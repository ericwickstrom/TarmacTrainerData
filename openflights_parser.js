// OpenFlights Parser for TarmacTrainer
// Parses airports.dat and creates a clean CSV with: name, location, iata, country, continent

const fs = require('fs');

// Country to continent mapping
const countryToContinentMap = {
  // North America
  'United States': 'North America',
  'Canada': 'North America',
  'Mexico': 'North America',
  'Guatemala': 'North America',
  'Belize': 'North America',
  'Honduras': 'North America',
  'El Salvador': 'North America',
  'Nicaragua': 'North America',
  'Costa Rica': 'North America',
  'Panama': 'North America',
  'Cuba': 'North America',
  'Jamaica': 'North America',
  'Haiti': 'North America',
  'Dominican Republic': 'North America',
  'Puerto Rico': 'North America',
  'Trinidad and Tobago': 'North America',
  'Barbados': 'North America',
  'Bahamas': 'North America',
  
  // South America
  'Brazil': 'South America',
  'Argentina': 'South America',
  'Chile': 'South America',
  'Peru': 'South America',
  'Colombia': 'South America',
  'Venezuela': 'South America',
  'Ecuador': 'South America',
  'Bolivia': 'South America',
  'Paraguay': 'South America',
  'Uruguay': 'South America',
  'Guyana': 'South America',
  'Suriname': 'South America',
  'French Guiana': 'South America',
  
  // Europe
  'United Kingdom': 'Europe',
  'Germany': 'Europe',
  'France': 'Europe',
  'Italy': 'Europe',
  'Spain': 'Europe',
  'Netherlands': 'Europe',
  'Belgium': 'Europe',
  'Switzerland': 'Europe',
  'Austria': 'Europe',
  'Sweden': 'Europe',
  'Norway': 'Europe',
  'Denmark': 'Europe',
  'Finland': 'Europe',
  'Ireland': 'Europe',
  'Portugal': 'Europe',
  'Greece': 'Europe',
  'Poland': 'Europe',
  'Czech Republic': 'Europe',
  'Hungary': 'Europe',
  'Romania': 'Europe',
  'Bulgaria': 'Europe',
  'Croatia': 'Europe',
  'Serbia': 'Europe',
  'Slovenia': 'Europe',
  'Slovakia': 'Europe',
  'Estonia': 'Europe',
  'Latvia': 'Europe',
  'Lithuania': 'Europe',
  'Russia': 'Europe', // European part, could be debated
  'Ukraine': 'Europe',
  'Belarus': 'Europe',
  'Moldova': 'Europe',
  'Iceland': 'Europe',
  'Luxembourg': 'Europe',
  'Malta': 'Europe',
  'Cyprus': 'Europe',
  
  // Asia
  'China': 'Asia',
  'Japan': 'Asia',
  'India': 'Asia',
  'South Korea': 'Asia',
  'Thailand': 'Asia',
  'Singapore': 'Asia',
  'Malaysia': 'Asia',
  'Indonesia': 'Asia',
  'Philippines': 'Asia',
  'Vietnam': 'Asia',
  'Cambodia': 'Asia',
  'Laos': 'Asia',
  'Myanmar': 'Asia',
  'Bangladesh': 'Asia',
  'Sri Lanka': 'Asia',
  'Nepal': 'Asia',
  'Pakistan': 'Asia',
  'Afghanistan': 'Asia',
  'Iran': 'Asia',
  'Iraq': 'Asia',
  'Turkey': 'Asia', // Transcontinental, but mostly Asian
  'Israel': 'Asia',
  'Jordan': 'Asia',
  'Lebanon': 'Asia',
  'Syria': 'Asia',
  'Saudi Arabia': 'Asia',
  'United Arab Emirates': 'Asia',
  'Qatar': 'Asia',
  'Kuwait': 'Asia',
  'Bahrain': 'Asia',
  'Oman': 'Asia',
  'Yemen': 'Asia',
  'Kazakhstan': 'Asia',
  'Uzbekistan': 'Asia',
  'Kyrgyzstan': 'Asia',
  'Tajikistan': 'Asia',
  'Turkmenistan': 'Asia',
  'Mongolia': 'Asia',
  'North Korea': 'Asia',
  'Taiwan': 'Asia',
  'Hong Kong': 'Asia',
  'Macau': 'Asia',
  
  // Africa
  'Egypt': 'Africa',
  'South Africa': 'Africa',
  'Nigeria': 'Africa',
  'Kenya': 'Africa',
  'Morocco': 'Africa',
  'Tunisia': 'Africa',
  'Algeria': 'Africa',
  'Libya': 'Africa',
  'Sudan': 'Africa',
  'Ethiopia': 'Africa',
  'Ghana': 'Africa',
  'Ivory Coast': 'Africa',
  'Senegal': 'Africa',
  'Mali': 'Africa',
  'Burkina Faso': 'Africa',
  'Niger': 'Africa',
  'Chad': 'Africa',
  'Cameroon': 'Africa',
  'Central African Republic': 'Africa',
  'Democratic Republic of the Congo': 'Africa',
  'Republic of the Congo': 'Africa',
  'Gabon': 'Africa',
  'Equatorial Guinea': 'Africa',
  'Sao Tome and Principe': 'Africa',
  'Angola': 'Africa',
  'Zambia': 'Africa',
  'Zimbabwe': 'Africa',
  'Botswana': 'Africa',
  'Namibia': 'Africa',
  'Lesotho': 'Africa',
  'Swaziland': 'Africa',
  'Mozambique': 'Africa',
  'Malawi': 'Africa',
  'Tanzania': 'Africa',
  'Uganda': 'Africa',
  'Rwanda': 'Africa',
  'Burundi': 'Africa',
  'Madagascar': 'Africa',
  'Mauritius': 'Africa',
  'Seychelles': 'Africa',
  
  // Oceania
  'Australia': 'Oceania',
  'New Zealand': 'Oceania',
  'Papua New Guinea': 'Oceania',
  'Fiji': 'Oceania',
  'Samoa': 'Oceania',
  'Tonga': 'Oceania',
  'Vanuatu': 'Oceania',
  'Solomon Islands': 'Oceania',
  'Palau': 'Oceania',
  'Marshall Islands': 'Oceania',
  'Micronesia': 'Oceania',
  'Kiribati': 'Oceania',
  'Tuvalu': 'Oceania',
  'Nauru': 'Oceania'
};

/**
 * Parses a CSV line handling quoted fields properly
 */
function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  
  result.push(current.trim());
  return result;
}

/**
 * Cleans airport name by removing quotes and standardizing format
 */
function cleanAirportName(name) {
  return name
    .replace(/"/g, '') // Remove quotes
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim();
}

/**
 * Gets continent for a country, returns 'Unknown' if not found
 */
function getContinent(country) {
  const cleanCountry = country.replace(/"/g, '').trim();
  return countryToContinentMap[cleanCountry] || 'Unknown';
}

/**
 * Checks if an airport should be included (has valid IATA code)
 */
function shouldIncludeAirport(iata, name, country) {
  // Must have valid IATA code
  if (!iata || iata === '\\N' || iata.length !== 3) {
    return false;
  }
  
  // Skip if no name or country
  if (!name || !country || name === '\\N' || country === '\\N') {
    return false;
  }
  
  return true;
}

/**
 * Main parsing function
 */
function parseOpenFlightsData(inputFile, outputFile) {
  console.log('Reading OpenFlights data...');
  
  try {
    const data = fs.readFileSync(inputFile, 'utf8');
    const lines = data.split('\n').filter(line => line.trim());
    
    console.log(`Processing ${lines.length} airport records...`);
    
    const airports = [];
    let skipped = 0;
    
    for (const line of lines) {
      try {
        const fields = parseCSVLine(line);
        
        if (fields.length >= 6) {
          const [
            airportId,
            name,
            city,
            country,
            iata,
            icao
          ] = fields;
          
          if (shouldIncludeAirport(iata, name, country)) {
            const continent = getContinent(country);
            
            // Only include if we can map to a continent
            if (continent !== 'Unknown') {
              airports.push({
                name: cleanAirportName(name),
                location: city.replace(/"/g, '').trim(),
                iata: iata.trim(),
                country: country.replace(/"/g, '').trim(),
                continent: continent
              });
            } else {
              skipped++;
            }
          } else {
            skipped++;
          }
        }
      } catch (error) {
        console.warn(`Error parsing line: ${line.substring(0, 50)}...`);
        skipped++;
      }
    }
    
    console.log(`Found ${airports.length} valid airports`);
    console.log(`Skipped ${skipped} records`);
    
    // Sort by continent, then country, then name
    airports.sort((a, b) => {
      if (a.continent !== b.continent) return a.continent.localeCompare(b.continent);
      if (a.country !== b.country) return a.country.localeCompare(b.country);
      return a.name.localeCompare(b.name);
    });
    
    // Create CSV output
    const csvHeader = 'name,location,iata,country,continent\n';
    const csvRows = airports.map(airport => 
      `"${airport.name}","${airport.location}","${airport.iata}","${airport.country}","${airport.continent}"`
    ).join('\n');
    
    const csvContent = csvHeader + csvRows;
    
    // Write to file
    fs.writeFileSync(outputFile, csvContent, 'utf8');
    
    console.log(`\nOutput written to: ${outputFile}`);
    console.log(`Total airports: ${airports.length}`);
    
    // Show continent breakdown
    const continentCounts = {};
    airports.forEach(airport => {
      continentCounts[airport.continent] = (continentCounts[airport.continent] || 0) + 1;
    });
    
    console.log('\nBreakdown by continent:');
    Object.entries(continentCounts)
      .sort(([,a], [,b]) => b - a)
      .forEach(([continent, count]) => {
        console.log(`  ${continent}: ${count} airports`);
      });
    
    return airports;
    
  } catch (error) {
    console.error('Error processing file:', error.message);
    return null;
  }
}

// Usage example
if (require.main === module) {
  const inputFile = 'airports.dat'; // OpenFlights data file
  const outputFile = 'tarmac_airports.csv'; // Clean output for TarmacTrainer
  
  console.log('TarmacTrainer Airport Data Parser');
  console.log('=================================');
  
  if (!fs.existsSync(inputFile)) {
    console.error(`Input file not found: ${inputFile}`);
    console.log('Please download the OpenFlights data first:');
    console.log('curl -o airports.dat https://raw.githubusercontent.com/jpatokal/openflights/master/data/airports.dat');
    process.exit(1);
  }
  
  const result = parseOpenFlightsData(inputFile, outputFile);
  
  if (result) {
    console.log('\n✅ Parsing complete!');
    console.log(`Clean airport data saved to: ${outputFile}`);
  } else {
    console.log('\n❌ Parsing failed!');
    process.exit(1);
  }
}

module.exports = { parseOpenFlightsData, countryToContinentMap };