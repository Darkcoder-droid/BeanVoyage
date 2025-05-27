
'use server';

import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs/promises'; // Using promises API for fs
import { format, parseISO,isToday } from 'date-fns';
import type { SuggestMenuItemsOutput as AISuggestMenuItemsOutput } from '@/ai/flows/allergy-based-suggestions'; // Base AI output
import type { MenuItem } from '@/lib/types'; // This should be the enhanced MenuItem type

// Function to find python executable
const getPythonExecutable = (): string => {
  return process.platform === 'win32' ? 'python' : 'python3';
};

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
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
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

async function generateNewMagicWord(): Promise<string> {
  return new Promise((resolve, reject) => {
    const pythonExecutable = getPythonExecutable();
    const scriptPath = path.join(process.cwd(), 'src', 'python_utils', 'get_magic_word.py');

    const pythonProcess = spawn(pythonExecutable, [scriptPath]);

    let stdoutData = '';
    let stderrData = '';

    pythonProcess.stdout.on('data', (data) => {
      stdoutData += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
      stderrData += data.toString();
    });

    pythonProcess.on('close', (code) => {
      if (code !== 0) {
        console.error(`Python script (get_magic_word.py) stderr: ${stderrData}`);
        reject(new Error(`Python script (get_magic_word.py) exited with code ${code}. Error: ${stderrData || 'Unknown Python error'}`));
      } else {
        resolve(stdoutData.trim());
      }
    });

    pythonProcess.on('error', (error) => {
      console.error(`Failed to start Python script (get_magic_word.py): ${error.message}`);
      reject(new Error(`Failed to start Python script: ${error.message}. Ensure Python is installed and in PATH.`));
    });
  });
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
    const newWord = await generateNewMagicWord();
    if (newWord) {
      await writeCache(newWord);
      return newWord;
    }
    throw new Error('Python script (get_magic_word.py) returned an empty magic word.');
  } catch (error) {
    console.error('Error generating new magic word:', error);
    if (error instanceof Error) {
        throw error;
    }
    throw new Error('An unknown error occurred while fetching the magic word.');
  }
}

export async function enhanceMenuItemsWithPython(initialItems: AISuggestMenuItemsOutput): Promise<MenuItem[]> {
  // Ensure initialItems is not undefined or null, provide an empty array if so.
  const itemsToProcess = initialItems || [];
  if (itemsToProcess.length === 0) {
    return []; // No items to process
  }
  
  return new Promise((resolve, reject) => {
    const pythonExecutable = getPythonExecutable();
    const scriptPath = path.join(process.cwd(), 'src', 'python_utils', 'advanced_menu_processor.py');
    
    // console.log(`Executing Python script at: ${scriptPath} with executable: ${pythonExecutable}`);
    // console.log('Sending items to Python:', JSON.stringify(itemsToProcess, null, 2));

    const pythonProcess = spawn(pythonExecutable, [scriptPath]);

    let stdoutData = '';
    let stderrData = '';

    pythonProcess.stdout.on('data', (data) => {
      stdoutData += data.toString();
    });

    pythonProcess.stderr.on('data', (data) => {
      stderrData += data.toString();
    });

    pythonProcess.on('close', (code) => {
      if (stderrData) { // Log Python's stderr regardless of exit code for debugging
        console.error(`Python script (advanced_menu_processor.py) stderr: ${stderrData}`);
      }
      if (code !== 0) {
        reject(new Error(`Python script (advanced_menu_processor.py) exited with code ${code}. See server logs for stderr.`));
      } else {
        try {
          // console.log('Raw output from Python:', stdoutData);
          const processedItems = JSON.parse(stdoutData.trim()) as MenuItem[];
          resolve(processedItems);
        } catch (parseError) {
          console.error('Error parsing JSON output from Python script (advanced_menu_processor.py):', parseError);
          console.error('Python stdout was:', stdoutData); // Log the problematic stdout
          // On parse error, consider returning initial items or empty to prevent full crash
          reject(new Error('Failed to parse JSON from Python menu processor.'));
        }
      }
    });

    pythonProcess.on('error', (error) => {
      console.error(`Failed to start Python script (advanced_menu_processor.py): ${error.message}`);
      reject(new Error(`Failed to start Python script: ${error.message}. Ensure Python is installed and in PATH.`));
    });

    // Write initial items to Python script's stdin
    try {
      pythonProcess.stdin.write(JSON.stringify(itemsToProcess));
      pythonProcess.stdin.end();
    } catch (writeError) {
        console.error('Error writing to Python script stdin:', writeError);
        reject(new Error('Failed to send data to Python menu processor.'));
    }
  });
}
