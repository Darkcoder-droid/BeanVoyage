
'use server';

import { spawn, type SpawnOptionsWithoutStdio } from 'child_process';
import path from 'path';
import fs from 'fs/promises'; // Using promises API for fs
import { format, parseISO, isToday } from 'date-fns';
import type { SuggestMenuItemsOutput as AISuggestMenuItemsOutput } from '@/ai/flows/allergy-based-suggestions'; // Base AI output
import type { MenuItem } from '@/lib/types'; // This should be the enhanced MenuItem type

const CACHE_DIR = path.join(process.cwd(), '.cache');
const CACHE_FILE_PATH = path.join(CACHE_DIR, 'magic_word_cache.json');

interface MagicWordCache {
  date: string; // YYYY-MM-DD
  word: string;
}

async function ensureCacheDirExists(): Promise<void> {
  try {
    await fs.mkdir(CACHE_DIR, { recursive: true });
  } catch (error) {
    console.error('Failed to create .cache directory:', error);
  }
}

async function readCache(): Promise<MagicWordCache | null> {
  try {
    await ensureCacheDirExists();
    const fileContent = await fs.readFile(CACHE_FILE_PATH, 'utf-8');
    return JSON.parse(fileContent) as MagicWordCache;
  } catch (error) {
    if (error instanceof Error && 'code' in error && (error as NodeJS.ErrnoException).code === 'ENOENT') {
      // File not found, expected
    } else {
        console.warn('Error reading magic word cache:', error);
    }
    return null;
  }
}

async function writeCache(word: string): Promise<void> {
  try {
    await ensureCacheDirExists();
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    const cacheData: MagicWordCache = { date: todayStr, word };
    await fs.writeFile(CACHE_FILE_PATH, JSON.stringify(cacheData), 'utf-8');
  } catch (error) {
    console.error('Error writing magic word cache:', error);
  }
}

async function executePythonScript(scriptPath: string, scriptArgs: string[], stdinData?: string): Promise<string> {
  const tryPythonCommand = (command: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      // Ensure scriptPath is absolute or correctly resolved based on cwd
      const absoluteScriptPath = path.isAbsolute(scriptPath) ? scriptPath : path.join(process.cwd(), scriptPath);
      
      const options: SpawnOptionsWithoutStdio = { cwd: process.cwd() };
      const pythonProcess = spawn(command, [absoluteScriptPath, ...scriptArgs], options);
      
      let stdoutData = '';
      let stderrData = '';

      pythonProcess.stdout.on('data', (data) => { stdoutData += data.toString(); });
      pythonProcess.stderr.on('data', (data) => { stderrData += data.toString(); });

      pythonProcess.on('close', (code) => {
        if (stderrData && code !== 0) {
            console.error(`Python script (${path.basename(scriptPath)} with ${command}) stderr: ${stderrData}`);
        }
        if (code !== 0) {
          reject(new Error(`Python script (${path.basename(scriptPath)} with ${command}) exited with code ${code}. Stderr: ${stderrData || 'None'}`));
        } else {
          resolve(stdoutData.trim());
        }
      });

      pythonProcess.on('error', (error: NodeJS.ErrnoException) => {
        reject(error); 
      });

      if (stdinData) {
        try {
          pythonProcess.stdin.write(stdinData);
          pythonProcess.stdin.end();
        } catch (writeError) {
            console.error(`Error writing to Python script (${path.basename(scriptPath)} with ${command}) stdin:`, writeError);
        }
      }
    });
  };

  try {
    return await tryPythonCommand('python3');
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      console.warn(`Python command 'python3' not found for script ${path.basename(scriptPath)}, trying 'python' instead.`);
      try {
        return await tryPythonCommand('python');
      } catch (pythonError: any) {
        const finalErrorMessage = `Failed to start Python script (${path.basename(scriptPath)}). Tried 'python3' (Error: ${error.message}) and 'python' (Error: ${pythonError.message}). Ensure Python is installed and in PATH.`;
        console.error(finalErrorMessage);
        throw new Error(finalErrorMessage);
      }
    }
    // If the error for python3 was not ENOENT, rethrow it.
    const nonEnoentErrorMessage = `Error executing Python script ${path.basename(scriptPath)} with 'python3': ${error.message}`;
    console.error(nonEnoentErrorMessage);
    throw new Error(nonEnoentErrorMessage);
  }
}


async function generateNewMagicWordUsingHelper(): Promise<string> {
  const scriptPath = path.join('src', 'python_utils', 'get_magic_word.py'); // Relative to CWD
  try {
    return await executePythonScript(scriptPath, []);
  } catch (error) {
    console.error(`Error generating new magic word via helper: ${error instanceof Error ? error.message : String(error)}`);
    throw error; // Re-throw the error to be caught by fetchMagicWord
  }
}

export async function fetchMagicWord(): Promise<string> {
  const cachedData = await readCache();
  
  if (cachedData) {
    try {
      const cacheDate = parseISO(cachedData.date); 
      if (isToday(cacheDate) && cachedData.word) {
        return cachedData.word;
      }
    } catch (e) {
      console.warn("Error parsing cache date, fetching new word.", e);
    }
  }

  try {
    const newWord = await generateNewMagicWordUsingHelper(); // Use the helper
    if (newWord) {
      await writeCache(newWord);
      return newWord;
    }
    // This part might be less reachable if executePythonScript throws clearly on empty stdout
    throw new Error('Python script (get_magic_word.py) returned an empty magic word.'); 
  } catch (error) {
    // Error is already logged by executePythonScript or generateNewMagicWordUsingHelper
    if (error instanceof Error) {
        throw error; // Re-throw the specific error
    }
    throw new Error('An unknown error occurred while fetching the magic word.');
  }
}

export async function enhanceMenuItemsWithPython(initialItems: AISuggestMenuItemsOutput): Promise<MenuItem[]> {
  const itemsToProcess = initialItems || [];
  if (itemsToProcess.length === 0) {
    return []; 
  }
  
  const scriptPath = path.join('src', 'python_utils', 'advanced_menu_processor.py'); // Relative to CWD
  
  try {
    const stdoutData = await executePythonScript(scriptPath, [], JSON.stringify(itemsToProcess));
    try {
      const processedItems = JSON.parse(stdoutData.trim()) as MenuItem[];
      return processedItems;
    } catch (parseError) {
      console.error('Error parsing JSON output from Python script (advanced_menu_processor.py):', parseError);
      console.error('Python stdout was:', stdoutData);
      throw new Error('Failed to parse JSON from Python menu processor.');
    }
  } catch (error) {
    // Error is already logged by executePythonScript
    if (error instanceof Error) {
        throw error; // Re-throw the specific error
    }
    throw new Error('An unknown error occurred while enhancing menu items with Python.');
  }
}
