
'use server';

import { spawn, type SpawnOptionsWithoutStdio } from 'child_process';
import path from 'path';
import type { SuggestMenuItemsOutput as AISuggestMenuItemsOutput } from '@/ai/flows/allergy-based-suggestions'; // Base AI output
import type { MenuItem } from '@/lib/types'; // This should be the enhanced MenuItem type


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
