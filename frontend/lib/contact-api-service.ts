import { API_URL } from './config';

// Contact and newsletter forms, these work without an account
export async function sendForm(endpoint: string, fields: { [name: string]: string }) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(fields),
  });
  const data = await response.json();
  if (!data.success) throw new Error(data.message || 'Something went wrong, please try again');
}
