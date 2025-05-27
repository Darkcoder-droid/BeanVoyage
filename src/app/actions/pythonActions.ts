
'use server';

import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs/promises'; // Using promises API for fs
import { format, parseISO,isToday } from 'date-fns';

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
    // Depending on strictness, could throw here
  }
}

async function readCache(): Promise<MagicWordCache | null> {
  try {
    await ensureCacheDirExists();
    const fileContent = await fs.readFile(CACHE_FILE_PATH, 'utf-8');
    return JSON.parse(fileContent) as MagicWordCache;
  } catch (error) {
    // If file doesn't exist or is invalid JSON, return null (cache miss)
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') {
      // File not found, expected on first run or if cache is cleared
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
        console.error(`Python script stderr: ${stderrData}`);
        reject(new Error(`Python script exited with code ${code}. Error: ${stderrData || 'Unknown Python error'}`));
      } else {
        resolve(stdoutData.trim());
      }
    });

    pythonProcess.on('error', (error) => {
      console.error(`Failed to start Python script: ${error.message}`);
      reject(new Error(`Failed to start Python script: ${error.message}. Ensure Python is installed and in PATH, and the script exists at ${scriptPath}.`));
    });
  });
}

export async function fetchMagicWord(): Promise<string> {
  const cachedData = await readCache();
  
  if (cachedData) {
    try {
      const cacheDate = parseISO(cachedData.date); // Ensure date string is parsed correctly
      if (isToday(cacheDate) && cachedData.word) {
        // console.log('Serving magic word from cache');
        return cachedData.word;
      }
    } catch (e) {
      console.warn("Error parsing cache date, fetching new word.", e);
    }
  }

  // console.log('Cache miss or stale, fetching new magic word from Python script');
  try {
    const newWord = await generateNewMagicWord();
    if (newWord) {
      await writeCache(newWord);
      return newWord;
    }
    throw new Error('Python script returned an empty magic word.');
  } catch (error) {
    console.error('Error generating new magic word:', error);
    // Fallback or rethrow, depending on desired behavior
    // For now, rethrow to let the caller handle it (e.g., display an error message)
    if (error instanceof Error) {
        throw error;
    }
    throw new Error('An unknown error occurred while fetching the magic word.');
  }
}
