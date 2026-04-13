// JavaScript Example: Reading Entities
// Filterable fields: name, species, breed, age, weight, gender, color, photo_url, owner_email, medical_notes, vaccinations
async function fetchPetEntities() {
    const response = await fetch(`https://base44.app/api/apps/69c2a9910ae2eb9d8aefd198/entities/Pet`, {
        headers: {
            'api_key': '4a91520cd2ac4c6e93b3bd3d6e89a763', // or use await User.me() to get the API key
            'Content-Type': 'application/json'
        }
    });
    const data = await response.json();
    console.log(data);
}

// JavaScript Example: Updating an Entity
// Filterable fields: name, species, breed, age, weight, gender, color, photo_url, owner_email, medical_notes, vaccinations
async function updatePetEntity(entityId, updateData) {
    const response = await fetch(`https://base44.app/api/apps/69c2a9910ae2eb9d8aefd198/entities/Pet/${entityId}`, {
        method: 'PUT',
        headers: {
            'api_key': '4a91520cd2ac4c6e93b3bd3d6e89a763', // or use await User.me() to get the API key
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(updateData)
    });
    const data = await response.json();
    console.log(data);
}