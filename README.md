# TarmacTrainer Airport Data Processing

This directory contains scripts to download, parse, and convert airport data from [OpenFlights.org](https://openflights.org/) for use in the TarmacTrainer mobile app.

## Overview

TarmacTrainer is an airport codes learning app built with React Native and Expo. This data processing pipeline converts the comprehensive OpenFlights airport database into a clean, curated format suitable for the mobile app.

## Quick Start

```bash
# 1. Download OpenFlights airport data
curl -o airports.dat https://raw.githubusercontent.com/jpatokal/openflights/master/data/airports.dat

# 2. Parse and clean the data
node openflights_parser.js

# 3. Convert CSV to JavaScript format
node csv_to_js_converter.js

# 4. Copy the resulting file to your React Native project
cp airports_full.js ../TarmacTrainer/src/data/
```

## Files

| File | Description |
|------|-------------|
| `airports.dat` | Raw OpenFlights data (downloaded) |
| `openflights_parser.js` | Parses raw data into clean CSV format |
| `tarmac_airports.csv` | Cleaned CSV output |
| `csv_to_js_converter.js` | Converts CSV to JavaScript/React Native format |
| `airports_full.js` | Final JavaScript file for the app |

## Data Structure

The final airport data has this structure:

```javascript
{
  name: "Los Angeles International Airport",
  location: "Los Angeles",
  iata: "LAX",
  country: "United States", 
  continent: "North America"
}
```

## Scripts

### 1. OpenFlights Parser (`openflights_parser.js`)

Downloads and processes the OpenFlights airport database.

**What it does:**
- Filters airports with valid IATA codes only
- Maps countries to continents 
- Cleans airport names and removes invalid data
- Outputs clean CSV format

**Usage:**
```bash
# Download data first
curl -o airports.dat https://raw.githubusercontent.com/jpatokal/openflights/master/data/airports.dat

# Run parser
node openflights_parser.js
```

**Output:** `tarmac_airports.csv` with ~4,000-5,000 airports

### 2. CSV to JavaScript Converter (`csv_to_js_converter.js`)

Converts the clean CSV to JavaScript format for React Native.

**What it does:**
- Parses CSV into JavaScript objects
- Adds helpful utility functions
- Creates importable ES6 module

**Usage:**
```bash
node csv_to_js_converter.js
```

**Output:** `airports_full.js` ready for React Native import

## Using in React Native

After processing, copy `airports_full.js` to your React Native project:

```bash
cp airports_full.js ../TarmacTrainer/src/data/
```

Then import in your app:

```javascript
import { 
  airports, 
  getRandomAirports, 
  searchAirports,
  getAirportsByContinent 
} from '../data/airports_full';

// Get 10 random airports for quiz
const quizAirports = getRandomAirports(10);

// Search for airports
const results = searchAirports('london');

// Filter by continent
const europeAirports = getAirportsByContinent('Europe');
```

## Available Functions

The generated JavaScript file includes these utility functions:

| Function | Description |
|----------|-------------|
| `getRandomAirports(count)` | Get random airports for quiz |
| `searchAirports(query)` | Search by name, location, IATA, or country |
| `getAirportsByContinent(continent)` | Filter airports by continent |
| `getAirportsByCountry(country)` | Filter airports by country |
| `getAirportByIATA(code)` | Find specific airport by IATA code |
| `getContinents()` | Get list of all continents |
| `getCountries()` | Get list of all countries |

## Data Quality

The processing pipeline:
- ✅ Only includes airports with valid 3-letter IATA codes
- ✅ Maps all countries to standardized continents
- ✅ Removes duplicate and invalid entries
- ✅ Standardizes airport names and formatting
- ✅ Sorts data by continent → country → name

## Continents

Airports are grouped into these continents:
- **North America** (US, Canada, Mexico, Central America, Caribbean)
- **South America**
- **Europe** 
- **Asia**
- **Africa**
- **Oceania** (Australia, New Zealand, Pacific Islands)

## Requirements

- **Node.js** (any recent version)
- **curl** (for downloading data)

No additional npm packages required - scripts use only Node.js built-ins.

## File Sizes

Typical output sizes:
- `airports.dat`: ~1.1MB (raw OpenFlights data)
- `tarmac_airports.csv`: ~380KB (cleaned data)
- `airports_full.js`: ~420KB (JavaScript format)

## Updating Data

To refresh the airport database:

```bash
# Download latest OpenFlights data
curl -o airports.dat https://raw.githubusercontent.com/jpatokal/openflights/master/data/airports.dat

# Re-run processing
node openflights_parser.js
node csv_to_js_converter.js

# Copy updated file to app
cp airports_full.js ../TarmacTrainer/src/data/
```

## License

- **Scripts**: MIT License (this project)
- **OpenFlights Data**: [Open Database License](https://opendatacommons.org/licenses/odbl/)

The airport data comes from OpenFlights.org and is subject to their licensing terms. This processing pipeline is provided under MIT license.

## Troubleshooting

**"Cannot find module" error:**
- Make sure you're in the directory with the script files
- Check filename spelling (common typo: `cs_to_js_converter.js` vs `csv_to_js_converter.js`)

**"Input file not found" error:**
- Run the curl command to download `airports.dat` first
- Make sure you're in the correct directory

**Empty or invalid output:**
- Check that `airports.dat` downloaded completely (~1.1MB)
- Verify the OpenFlights URL is still accessible

## Contributing

This data processing pipeline is part of the TarmacTrainer project. See the main project repository for contribution guidelines.