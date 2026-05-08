const { promisePool } = require('../db');

/**
 * Calculate the distance between two geographical coordinates
 * using the Haversine formula.
 * @param {number} lat1 - Latitude of point 1
 * @param {number} lon1 - Longitude of point 1
 * @param {number} lat2 - Latitude of point 2
 * @param {number} lon2 - Longitude of point 2
 * @returns {number} Distance in kilometers
 */
function calculateDistance(lat1, lon1, lat2, lon2) {
    const toRad = (value) => (value * Math.PI) / 180;
    const R = 6371; // Radius of the Earth in kilometers

    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) *
            Math.cos(toRad(lat2)) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    return parseFloat(distance.toFixed(2));
}

/**
 * Add School API
 * POST /addSchool
 * Validates input and adds a new school to the database.
 */
const addSchool = async (req, res) => {
    try {
        const { name, address, latitude, longitude } = req.body;

        // ---- Input Validation ----
        const errors = [];

        if (!name || typeof name !== 'string' || name.trim().length === 0) {
            errors.push('name is required and must be a non-empty string.');
        }

        if (!address || typeof address !== 'string' || address.trim().length === 0) {
            errors.push('address is required and must be a non-empty string.');
        }

        if (latitude === undefined || latitude === null || latitude === '') {
            errors.push('latitude is required.');
        } else if (isNaN(parseFloat(latitude)) || parseFloat(latitude) < -90 || parseFloat(latitude) > 90) {
            errors.push('latitude must be a valid number between -90 and 90.');
        }

        if (longitude === undefined || longitude === null || longitude === '') {
            errors.push('longitude is required.');
        } else if (isNaN(parseFloat(longitude)) || parseFloat(longitude) < -180 || parseFloat(longitude) > 180) {
            errors.push('longitude must be a valid number between -180 and 180.');
        }

        if (errors.length > 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Validation failed',
                errors
            });
        }

        // ---- Insert into Database ----
        const insertQuery = `INSERT INTO schools (name, address, latitude, longitude) VALUES (?, ?, ?, ?)`;
        const [result] = await promisePool.query(insertQuery, [
            name.trim(),
            address.trim(),
            parseFloat(latitude),
            parseFloat(longitude)
        ]);

        res.status(201).json({
            status: 'success',
            message: 'School added successfully!',
            data: {
                id: result.insertId,
                name: name.trim(),
                address: address.trim(),
                latitude: parseFloat(latitude),
                longitude: parseFloat(longitude)
            }
        });
    } catch (error) {
        console.error('Error adding school:', error.message);
        res.status(500).json({
            status: 'error',
            message: 'Failed to add school. Please try again.'
        });
    }
};

/**
 * List Schools API
 * GET /listSchools?latitude=<lat>&longitude=<lng>
 * Fetches all schools sorted by proximity to the user's location.
 */
const listSchools = async (req, res) => {
    try {
        const { latitude, longitude } = req.query;

        // ---- Input Validation ----
        const errors = [];

        if (!latitude) {
            errors.push('latitude query parameter is required.');
        } else if (isNaN(parseFloat(latitude)) || parseFloat(latitude) < -90 || parseFloat(latitude) > 90) {
            errors.push('latitude must be a valid number between -90 and 90.');
        }

        if (!longitude) {
            errors.push('longitude query parameter is required.');
        } else if (isNaN(parseFloat(longitude)) || parseFloat(longitude) < -180 || parseFloat(longitude) > 180) {
            errors.push('longitude must be a valid number between -180 and 180.');
        }

        if (errors.length > 0) {
            return res.status(400).json({
                status: 'error',
                message: 'Validation failed',
                errors
            });
        }

        const userLat = parseFloat(latitude);
        const userLon = parseFloat(longitude);

        // ---- Fetch All Schools ----
        const [schools] = await promisePool.query('SELECT * FROM schools');

        // ---- Calculate Distance and Sort ----
        const schoolsWithDistance = schools.map((school) => ({
            ...school,
            distance: calculateDistance(userLat, userLon, school.latitude, school.longitude)
        }));

        schoolsWithDistance.sort((a, b) => a.distance - b.distance);

        res.status(200).json({
            status: 'success',
            message: `Found ${schoolsWithDistance.length} school(s).`,
            userLocation: { latitude: userLat, longitude: userLon },
            data: schoolsWithDistance
        });
    } catch (error) {
        console.error('Error listing schools:', error.message);
        res.status(500).json({
            status: 'error',
            message: 'Failed to fetch schools. Please try again.'
        });
    }
};

module.exports = { addSchool, listSchools };
