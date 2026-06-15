

const BASE_URL = 'http://localhost:3000';

async function runTests() {
  console.log('🚀 Starting API Integration Tests...\n');

  let categoryId, supplierId, productId;

  // 1. Test Category Creation (POST /categories)
  try {
    console.log('📌 Test 1: Creating a category...');
    const res = await fetch(`${BASE_URL}/categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Eletrônicos', description: 'Produtos eletrônicos em geral' })
    });
    const data = await res.json();
    if (res.status === 201) {
      console.log('✅ Category created:', data);
      categoryId = data.id;
    } else {
      console.error(`❌ Failed (Status ${res.status}):`, data);
    }
  } catch (err) {
    console.error('❌ Error during category creation:', err.message);
  }

  // 2. Test Category List (GET /categories)
  try {
    console.log('\n📌 Test 2: Listing all categories...');
    const res = await fetch(`${BASE_URL}/categories`);
    const data = await res.json();
    if (res.status === 200) {
      console.log(`✅ List retrieved. Found ${data.length} categories.`);
    } else {
      console.error(`❌ Failed (Status ${res.status}):`, data);
    }
  } catch (err) {
    console.error('❌ Error listing categories:', err.message);
  }

  // 3. Test Supplier Creation (POST /suppliers)
  try {
    console.log('\n📌 Test 3: Creating a supplier...');
    const res = await fetch(`${BASE_URL}/suppliers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Distribuidora Tech',
        cnpj: '12.345.678/0001-90',
        email: 'contato@disttech.com',
        phone: '11999999999'
      })
    });
    const data = await res.json();
    if (res.status === 201) {
      console.log('✅ Supplier created:', data);
      supplierId = data.id;
    } else {
      console.error(`❌ Failed (Status ${res.status}):`, data);
    }
  } catch (err) {
    console.error('❌ Error during supplier creation:', err.message);
  }

  // 4. Test Product Creation (POST /products)
  try {
    console.log('\n📌 Test 4: Creating a product...');
    const res = await fetch(`${BASE_URL}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Teclado Mecânico RGB',
        description: 'Teclado mecânico switch azul',
        unity: 'un',
        currentStock: 0,
        minimunStock: 5,
        categoryId: categoryId,
        supplierId: supplierId
      })
    });
    const data = await res.json();
    if (res.status === 201) {
      console.log('✅ Product created:', data);
      productId = data.id;
    } else {
      console.error(`❌ Failed (Status ${res.status}):`, data);
    }
  } catch (err) {
    console.error('❌ Error during product creation:', err.message);
  }

  // 5. Test Stock Movement - IN (POST /stock-movements)
  try {
    console.log('\n📌 Test 5: Registering Stock Movement (IN)...');
    const res = await fetch(`${BASE_URL}/stock-movements`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'IN',
        quantity: 10,
        notes: 'Entrada de estoque inicial',
        productId: productId
      })
    });
    const data = await res.json();
    if (res.status === 201) {
      console.log('✅ Stock Movement (IN) created:', data);
      console.log('📈 New Product Stock:', data.product.currentStock);
    } else {
      console.error(`❌ Failed (Status ${res.status}):`, data);
    }
  } catch (err) {
    console.error('❌ Error during Stock Movement (IN):', err.message);
  }

  // 6. Test Stock Movement - OUT Success (POST /stock-movements)
  try {
    console.log('\n📌 Test 6: Registering Stock Movement (OUT) - Within Stock limits...');
    const res = await fetch(`${BASE_URL}/stock-movements`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'OUT',
        quantity: 4,
        notes: 'Venda de 4 unidades',
        productId: productId
      })
    });
    const data = await res.json();
    if (res.status === 201) {
      console.log('✅ Stock Movement (OUT) created:', data);
      console.log('📉 New Product Stock:', data.product.currentStock);
    } else {
      console.error(`❌ Failed (Status ${res.status}):`, data);
    }
  } catch (err) {
    console.error('❌ Error during Stock Movement (OUT):', err.message);
  }

  // 7. Test Stock Movement - OUT Failure (POST /stock-movements)
  try {
    console.log('\n📌 Test 7: Registering Stock Movement (OUT) - Exceeding Stock limit...');
    const res = await fetch(`${BASE_URL}/stock-movements`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'OUT',
        quantity: 10, // Max stock left is 6 (10 - 4)
        notes: 'Tentativa de retirada excessiva',
        productId: productId
      })
    });
    const data = await res.json();
    if (res.status === 400) {
      console.log('✅ Test passed! Received expected validation error:', data);
    } else {
      console.error(`❌ Unexpected success/status (Status ${res.status}):`, data);
    }
  } catch (err) {
    console.error('❌ Error during stock limit test:', err.message);
  }

  // 8. Test Stock Movement Immutability (PUT should not be mapped)
  try {
    console.log('\n📌 Test 8: Testing Stock Movement Immutability...');
    const res = await fetch(`${BASE_URL}/stock-movements/1`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quantity: 100 })
    });
    const data = await res.json();
    if (res.status === 404) {
      console.log('✅ Test passed! Movement endpoints cannot be updated (returns 404):', data);
    } else {
      console.error(`❌ Unexpected success/status (Status ${res.status}):`, data);
    }
  } catch (err) {
    console.error('❌ Error testing immutability:', err.message);
  }

  console.log('\n🏁 Tests Completed.');
}

runTests();
