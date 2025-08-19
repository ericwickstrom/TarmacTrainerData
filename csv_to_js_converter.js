// CSV to JavaScript Converter for TarmacTrainer
// Converts tarmac_airports.csv to airports_full.js for React Native usage

const fs = require('fs');
const path = require('path');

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
 * Escapes quotes in strings for JavaScript output
 */
function escapeForJS(str) {
  return str.replace(/"/g, '\\"').replace(/'/g, "\\'");
}

/**
 * Converts CSV to JavaScript array format
 */
function convertCSVToJS(csvFile, outputFile) {
  console.log(`Converting ${csvFile} to ${outputFile}...`);
  
  try {
    // Read CSV file
    const csvData = fs.readFileSync(csvFile, 'utf8');
    const lines = csvData.split('\n').filter(line => line.trim());
    
    if (lines.length === 0) {
      throw new Error('CSV file is empty');
    }
    
    // Parse header
    const header = parseCSVLine(lines[0]);
    console.log(`Header: ${header.join(', ')}`);
    
    // Validate expected columns
    const expectedColumns = ['name', 'location', 'iata', 'country', 'continent'];
    const hasAllColumns = expectedColumns.every(col => header.includes(col));
    
    if (!hasAllColumns) {
      console.warn('Warning: Expected columns not found. Expected:', expectedColumns);
      console.warn('Found:', header);
    }
    
    // Parse data rows
    const airports = [];
    let errorCount = 0;
    
    for (let i = 1; i < lines.length; i++) {
      try {
        const fields = parseCSVLine(lines[i]);
        
        if (fields.length >= 5) {
          const [name, location, iata, country, continent] = fields.map(field => 
            field.replace(/^"/, '').replace(/"$/, '') // Remove surrounding quotes
          );
          
          // Validate required fields
          if (name && location && iata && country && continent) {
            airports.push({
              name: name.trim(),
              location: location.trim(),
              iata: iata.trim().toUpperCase(),
              country: country.trim(),
              continent: continent.trim()
            });
          } else {
            errorCount++;
            console.warn(`Row ${i + 1}: Missing required fields`);
          }
        } else {
          errorCount++;
          console.warn(`Row ${i + 1}: Insufficient columns (${fields.length})`);
        }
      } catch (error) {
        errorCount++;
        console.warn(`Row ${i + 1}: Parse error - ${error.message}`);
      }
    }
    
    console.log(`Parsed ${airports.length} airports successfully`);
    if (errorCount > 0) {
      console.log(`Skipped ${errorCount} rows due to errors`);
    }
    
    // Generate JavaScript file content
    const jsContent = generateJSFile(airports);
    
    // Write to file
    fs.writeFileSync(outputFile, jsContent, 'utf8');
    
    console.log(`✅ Successfully converted to ${outputFile}`);
    
    // Show statistics
    showStatistics(airports);
    
    return airports;
    
  } catch (error) {
    console.error('❌ Error converting CSV:', error.message);
    return null;
  }
}

/**
 * Generates the JavaScript file content
 */
function generateJSFile(airports) {
  const timestamp = new Date().toISOString();
  
  let content = `// TarmacTrainer Airport Database
// Generated from OpenFlights data on ${timestamp}
// Total airports: ${airports.length}

export const airports = [
`;

  // Add each airport as a JavaScript object
  airports.forEach((airport, index) => {
    const isLast = index === airports.length - 1;
    content += `  {
    name: "${escapeForJS(airport.name)}",
    location: "${escapeForJS(airport.location)}",
    iata: "${airport.iata}",
    country: "${escapeForJS(airport.country)}",
    continent: "${airport.continent}"
  }${isLast ? '' : ','}
`;
  });

  content += `];

// Helper functions for working with airport data

/**
 * Get airports by continent
 */
export const getAirportsByContinent = (continent) => {
  return airports.filter(airport => airport.continent === continent);
};

/**
 * Get airports by country
 */
export const getAirportsByCountry = (country) => {
  return airports.filter(airport => airport.country === country);
};

/**
 * Search airports by name, location, or IATA code
 */
export const searchAirports = (query) => {
  const searchTerm = query.toLowerCase();
  return airports.filter(airport => 
    airport.name.toLowerCase().includes(searchTerm) ||
    airport.location.toLowerCase().includes(searchTerm) ||
    airport.iata.toLowerCase().includes(searchTerm) ||
    airport.country.toLowerCase().includes(searchTerm)
  );
};

/**
 * Get random airports for quiz
 */
export const getRandomAirports = (count = 10) => {
  const shuffled = [...airports].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

/**
 * Get airport by IATA code
 */
export const getAirportByIATA = (iata) => {
  return airports.find(airport => airport.iata === iata.toUpperCase());
};

/**
 * Get all continents
 */
export const getContinents = () => {
  return [...new Set(airports.map(airport => airport.continent))].sort();
};

/**
 * Get all countries
 */
export const getCountries = () => {
  return [...new Set(airports.map(airport => airport.country))].sort();
};

// Export count for easy access
export const totalAirports = airports.length;
`;

  return content;
}

/**
 * Shows statistics about the converted data
 */
function showStatistics(airports) {
  console.log('\n📊 Airport Database Statistics:');
  console.log('================================');
  
  // Count by continent
  const continentCounts = {};
  airports.forEach(airport => {
    continentCounts[airport.continent] = (continentCounts[airport.continent] || 0) + 1;
  });
  
  console.log('\nBy Continent:');
  Object.entries(continentCounts)
    .sort(([,a], [,b]) => b - a)
    .forEach(([continent, count]) => {
      const percentage = ((count / airports.length) * 100).toFixed(1);
      console.log(`  ${continent}: ${count} (${percentage}%)`);
    });
  
  // Top countries
  const countryCounts = {};
  airports.forEach(airport => {
    countryCounts[airport.country] = (countryCounts[airport.country] || 0) + 1;
  });
  
  console.log('\nTop 10 Countries:');
  Object.entries(countryCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 10)
    .forEach(([country, count]) => {
      console.log(`  ${country}: ${count}`);
    });
  
  console.log(`\nTotal: ${airports.length} airports`);
}

// Usage
if (require.main === module) {
  const inputFile = 'tarmac_airports.csv';
  const outputFile = 'airports_full.js';
  
  console.log('TarmacTrainer CSV to JavaScript Converter');
  console.log('=========================================');
  
  if (!fs.existsSync(inputFile)) {
    console.error(`❌ Input file not found: ${inputFile}`);
    console.log('Make sure tarmac_airports.csv is in the same directory as this script.');
    process.exit(1);
  }
  
  const result = convertCSVToJS(inputFile, outputFile);
  
  if (result) {
    console.log('\n✅ Conversion complete!');
    console.log(`JavaScript file created: ${outputFile}`);
    console.log('\nNext steps:');
    console.log('1. Move airports_full.js to src/data/ in your React Native project');
    console.log('2. Import in your app: import { airports, getRandomAirports } from "../data/airports_full"');
  } else {
    console.log('\n❌ Conversion failed!');
    process.exit(1);
  }
}

module.exports = { convertCSVToJS };