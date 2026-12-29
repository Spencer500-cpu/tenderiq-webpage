export function createAutoBidApiClient({ baseUrl = '/api', fetcher = fetch } = {}) {
  async function request(path, options = {}) {
    const response = await fetcher(`${baseUrl}${path}`, {
      credentials: 'include',
      ...options,
      headers: {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers || {}),
      },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(data.message || data.error || `Request failed (${response.status})`);
      error.status = response.status;
      error.code = data.error;
      throw error;
    }
    return data;
  }

  return {
    getHealth: () => request('/health'),
    getTenders: () => request('/tenders'),
    getOffers: () => request('/offers'),
    getPolicy: () => request('/policy'),
    getQuotes: () => request('/quotes'),
    getPriceSources: () => request('/price-sources'),
    getPortalConnectors: () => request('/portal-connectors'),
    getSubmissions: () => request('/submissions'),
    savePolicy: (policy) => request('/policy', { method: 'PUT', body: JSON.stringify(policy) }),
    createQuote: (tenderId, payload) => request(`/tenders/${encodeURIComponent(tenderId)}/quotes`, { method: 'POST', body: JSON.stringify(payload) }),
    prepareBid: (tenderId) => request(`/tenders/${encodeURIComponent(tenderId)}/prepare-bid`, { method: 'POST', body: '{}' }),
  };
}
