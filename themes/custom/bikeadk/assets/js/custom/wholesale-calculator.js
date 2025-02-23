// Standard quantity ranges for all products
const QUANTITY_RANGES = [
  { min: 1, max: 24 },
  { min: 25, max: 49 },
  { min: 50, max: 99 },
  { min: 100, max: Infinity }
];

// Product pricing data
const PRODUCT_PRICES = {
  'roadie': [58, 55, 52, 48]  // Prices correspond to QUANTITY_RANGES
};

class OrderCalculator {
  constructor(formSelector) {
    this.form = document.querySelector(formSelector);
    this.productRows = new Map(); // Stores product rows by product ID
  }

  // Initialize the calculator with product rows
  initialize() {
    // Get all product rows and group them by product ID
    const rows = this.form.querySelectorAll('div.product-row table tr');
    rows.forEach(row => {
      const productId = row.getAttribute('data-product-id');
      if (!this.productRows.has(productId)) {
        this.productRows.set(productId, []);
      }
      this.productRows.get(productId).push(row);
    });
  }

  // Get price for a given quantity
  getPriceForQuantity(productId, quantity) {
    const prices = PRODUCT_PRICES[productId];
    if (!prices) {
      console.warn(`No pricing found for product: ${productId}`);
      return 0;
    }

    // Find the applicable range
    const rangeIndex = QUANTITY_RANGES.findIndex(range =>
      quantity >= range.min && quantity <= range.max
    );

    return rangeIndex !== -1 ? prices[rangeIndex] : 0;
  }

  // Calculate price for a specific product based on total quantity across all its rows
  calculateProductPrice(productId) {
    const rows = this.productRows.get(productId) || [];
    const totalQuantity = rows.reduce((sum, row) => {
      const quantityInput = row.querySelector('.form-number');
      return sum + (parseInt(quantityInput?.value) || 0);
    }, 0);

    const pricePerUnit = this.getPriceForQuantity(productId, totalQuantity);

    return {
      quantity: totalQuantity,
      pricePerUnit: pricePerUnit,
      totalPrice: totalQuantity * pricePerUnit
    };
  }

  // Calculate total price for all products
  calculateTotalPrice() {
    let orderSummary = {
      products: {},
      totalPrice: 0
    };

    for (const [productId, rows] of this.productRows) {
      const productCalc = this.calculateProductPrice(productId);
      orderSummary.products[productId] = productCalc;
      orderSummary.totalPrice += productCalc.totalPrice;

      // Update individual row totals
      rows.forEach((row, index) => {
        const quantityInput = row.querySelector('.form-number');
        const quantity = parseInt(quantityInput?.value) || 0;
        const rowTotal = quantity * productCalc.pricePerUnit;

        // Find the total_cost input for this row
        const totalCostInput = row.querySelector('input[name$="[total_cost]"]');
        if (totalCostInput) {
          totalCostInput.value = rowTotal.toFixed(2);
        }
      });
    }

    return orderSummary;
  }

  // Add event listeners for automatic calculation
  attachEventListeners() {
    this.form.addEventListener('input', event => {
      if (event.target.classList.contains('form-number')) {
        this.updatePriceDisplay();
      }
    });

    // Handle newly added rows
    const observer = new MutationObserver(mutations => {
      mutations.forEach(mutation => {
        mutation.addedNodes.forEach(node => {
          if (node.matches('div.product-row table tr')) {
            const productId = node.getAttribute('data-product-id');
            if (!this.productRows.has(productId)) {
              this.productRows.set(productId, []);
            }
            this.productRows.get(productId).push(node);
          }
        });
      });
    });

    observer.observe(this.form, { childList: true, subtree: true });
  }

  // Update price display in the UI
  updatePriceDisplay() {
    const summary = this.calculateTotalPrice();

    // Update grand total if there's a display element for it
    const grandTotalElement = this.form.querySelector('#grand-total');
    if (grandTotalElement) {
      grandTotalElement.textContent = `$${summary.totalPrice.toFixed(2)}`;
    }
  }
}

// Example usage:
// const calculator = new OrderCalculator('#order-form');
// calculator.initialize();
// calculator.attachEventListeners();
