const axios = require('axios');
require('dotenv').config();

async function findLookalikeCompanies(seedDomain) {
  try {
    const response = await axios.post(
      'https://api.ocean.io/v3/search/companies',
      {
        size: 10,
        companiesFilters: {
          lookalikeDomains: [seedDomain]
        }
      },
      {
        headers: {
          'x-api-token': process.env.OCEAN_API_KEY,
          'Content-Type': 'application/json'
        }
      }
    );

    // Log exact keys to understand structure
    console.log('Response keys:', Object.keys(response.data));
    console.log('Full response:', JSON.stringify(response.data, null, 2).slice(0, 500));

    // Try all possible locations
    const data = response.data;
    let results = [];

    if (Array.isArray(data)) {
      results = data;
    } else if (Array.isArray(data.companies)) {
      results = data.companies;
    } else if (Array.isArray(data.results)) {
      results = data.results;
    } else if (Array.isArray(data.data)) {
      results = data.data;
    } else if (Array.isArray(data.items)) {
      results = data.items;
    }

    // Extract domains — try both structures
    const domains = results.map(item => {
      return item?.company?.domain || item?.domain || null;
    }).filter(Boolean);

    console.log(`Found ${domains.length} lookalike companies:`);
    domains.forEach(d => console.log(`  - ${d}`));

    return domains;

  } catch (error) {
    console.error('Ocean.io error status:', error.response?.status);
    console.error('Ocean.io error data:', JSON.stringify(error.response?.data, null, 2));
    console.error('Ocean.io message:', error.message);
    return [];
  }
}

module.exports = { findLookalikeCompanies };