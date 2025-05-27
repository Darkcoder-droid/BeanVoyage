
'use server';

import { spawn } from 'child_process';
import path from 'path';

// Function to find python executable
const getPythonExecutable = (): string => {
  // For local dev, 'python3' or 'python' usually works.
  // This might need adjustment based on your environment's Python setup.
  return process.platform === 'win32' ? 'python' : 'python3';
};

export async function fetchMagicWord(): Promise<string> {
  return new Promise((resolve, reject) => {
    const pythonExecutable = getPythonExecutable();
    const scriptPath = path.join(process.cwd(), 'src', 'python_utils', 'get_magic_word.py');

    // Ensure the directory src/python_utils exists and the script is there.
    // console.log(`Attempting to execute Python script at: ${scriptPath} with ${pythonExecutable}`);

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
