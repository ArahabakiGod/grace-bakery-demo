// Routes all /api traffic (axios and plain fetch) to the in-memory mock. Called once from index.js when DEMO is on.
import { AxiosError } from 'axios';
import api from '../api/axios';
import { handle } from './mockApi';

const delay = () => new Promise((r) => setTimeout(r, 120));
const parse = (b) => {
  if (typeof b !== 'string') return b || {};
  try { return JSON.parse(b); } catch (e) { return {}; }
};

export function installDemoApi() {
  api.defaults.adapter = async (config) => {
    await delay();
    const url = (config.baseURL || '') + config.url;
    const res = handle(config.method || 'get', url, parse(config.data));
    if ((config.method || 'get').toLowerCase() !== 'get') window.dispatchEvent(new Event('demo:cart'));
    const response = { data: res.data, status: res.status, statusText: String(res.status), headers: {}, config, request: {} };
    if (res.status >= 400) throw new AxiosError(`Request failed with status code ${res.status}`, AxiosError.ERR_BAD_REQUEST, config, {}, response);
    return response;
  };

  const realFetch = window.fetch.bind(window);
  window.fetch = async (input, init = {}) => {
    const url = typeof input === 'string' ? input : input.url;
    if (!url || !url.startsWith('/api')) return realFetch(input, init);
    await delay();
    const res = handle(init.method || 'GET', url, parse(init.body));
    return new Response(JSON.stringify(res.data), { status: res.status, headers: { 'Content-Type': 'application/json' } });
  };
}
