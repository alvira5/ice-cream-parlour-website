 // Pricing configuration
    const basePriceByFlavor = {
      Vanilla: 40,
      Chocobar: 50,
      Strawberry: 45,
      ButterScotch: 60,
      Mango: 55,
      Pista: 60,
      Kulfi: 50,
      Rajbhog: 160,
      MintChocolateChip: 52,
      CookiesAndCream: 53
    };
    const sizeMultiplier = { small: 1, medium: 1.5, large: 2 };
    const toppingPrice = {
      sprinkles: 5,
      oreo: 8,
      candy: 4,
      strawberry_bits: 6,
      roasted_coconut: 7,
      marshmallow: 6,
      chocolate_chips: 8,
      nuts: 10,
      caramel: 7
    };

    const form = document.getElementById('iceCreamForm');
    const result = document.getElementById('orderHelp');
    const summaryBox = document.getElementById('summaryBox');
    const summaryText = document.getElementById('summaryText');
    const historyList = document.getElementById('historyList');

    function getSelectedToppings() {
      const sel = document.getElementById('toppings');
      return Array.from(sel.selectedOptions).map(o => o.value);
    }

    function calculatePrice(flavour, size, toppings, quantity) {
      const base = basePriceByFlavor[flavour] || 45;
      const mult = sizeMultiplier[size] || 1;
      let toppingTotal = toppings.reduce((sum, t) => sum + (toppingPrice[t] || 0), 0);
      let pricePerItem = Math.round((base * mult) + toppingTotal);
      return pricePerItem * quantity;
    }

    function buildSummary(order) {
      return [
        `Name: ${order.name}`,
        `Age: ${order.age}`,
        `Flavour: ${order.flavour}`,
        `Size: ${order.size}`,
        `Toppings: ${order.toppings.length ? order.toppings.join(', ') : 'None'}`,
        `Quantity: ${order.quantity}`,
        `Total Price: ₹${order.totalPrice}`
      ].join('\n');
    }

    function saveOrderToHistory(order) {
      const key = 'icecream_orders_v1';
      const list = JSON.parse(localStorage.getItem(key) || '[]');
      list.unshift(order);
      if (list.length > 20) list.pop();
      localStorage.setItem(key, JSON.stringify(list));
      renderHistory();
    }

    function renderHistory() {
      const key = 'icecream_orders_v1';
      const list = JSON.parse(localStorage.getItem(key) || '[]');
      historyList.innerHTML = '';
      if (!list.length) {
        const li = document.createElement('li');
        li.textContent = 'No orders yet.';
        historyList.appendChild(li);
        return;
      }
      list.forEach((o, idx) => {
        const li = document.createElement('li');
        li.textContent = `${o.name} — ${o.flavour} (${o.size}) x${o.quantity} — ₹${o.totalPrice}`;
        historyList.appendChild(li);
      });
    }

    document.getElementById('clearHistory').addEventListener('click', () => {
      localStorage.removeItem('icecream_orders_v1');
      renderHistory();
    });

    document.getElementById('resetBtn').addEventListener('click', () => {
      form.reset();
      summaryBox.style.display = 'none';
      result.textContent = '';
    });

    // live preview / price update
    ['flavour','size','toppings','quantity','name','age'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('change', updatePreview);
      el.addEventListener('input', updatePreview);
    });

    function updatePreview() {
      const name = document.getElementById('name').value.trim();
      const age = parseInt(document.getElementById('age').value, 10) || '';
      const flavour = document.getElementById('flavour').value;
      const size = document.getElementById('size').value;
      const toppings = getSelectedToppings();
      const quantity = parseInt(document.getElementById('quantity').value, 10) || 1;

      if (!flavour || !size) {
        result.textContent = name ? `Hello ${name}. Choose flavour and size to see price.` : 'Choose flavour and size to see price.';
        summaryBox.style.display = 'none';
        return;
      }
      const price = calculatePrice(flavour, size, toppings, quantity);
      result.textContent = `Preview: ${name || 'Guest'} — ${flavour} (${size}) x${quantity} — ₹${price}`;
    }

    form.addEventListener('submit', function(event) {
      event.preventDefault();
      const name = document.getElementById('name').value.trim();
      const age = parseInt(document.getElementById('age').value, 10);
      const flavour = document.getElementById('flavour').value;
      const size = document.getElementById('size').value;
      const toppings = getSelectedToppings();
      const quantity = parseInt(document.getElementById('quantity').value, 10) || 1;

      if (!name) {
        result.textContent = 'Please enter your name.';
        return;
      }
      if (!age || age < 1) {
        result.textContent = 'Please enter a valid age.';
        return;
      }
      if (age <= 5) {
        result.textContent = `Sorry, ${name}. Only individuals older than 5 years can order ice cream.`;
        return;
      }
      if (!flavour || !size) {
        result.textContent = 'Please select flavour and size.';
        return;
      }

      const totalPrice = calculatePrice(flavour, size, toppings, quantity);

      const order = {
        id: Date.now(),
        name,
        age,
        flavour,
        size,
        toppings,
        quantity,
        totalPrice,
        createdAt: new Date().toISOString()
      };

      // show summary and save
      summaryText.textContent = buildSummary(order);
      summaryBox.style.display = 'block';
      result.textContent = `Thank you, ${name}! Your order has been placed. Total: ₹${totalPrice}`;
      saveOrderToHistory(order);
      form.reset();
      setTimeout(() => { summaryBox.scrollIntoView({behavior:'smooth'}); }, 100);
    });

    // initial render
    renderHistory();
    updatePreview();