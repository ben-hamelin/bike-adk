// Standard quantity ranges for all products
const QUANTITY_RANGES = [
  { min: 1, max: 24 },
  { min: 25, max: 49 },
  { min: 50, max: 99 },
  { min: 100, max: Infinity }
];

// Product pricing data - keys match the data-drupal-selector prefix
const PRODUCT_PRICES = {
  'roadie-jersey': [58, 55, 52, 48]  // Prices correspond to QUANTITY_RANGES
};

class OrderCalculator {
  constructor(formSelector) {
    this.form = document.querySelector(formSelector);
    this.productRows = new Map(); // Stores product rows by product ID
    this.debug = true;
    this.boundInputHandler = this.handleInput.bind(this);
  }

  log(...args) {
    if (this.debug) {
      console.log(...args);
    }
  }

  getProductId(row) {
    const table = row.closest('table[data-drupal-selector]');
    if (!table) return null;

    const selector = table.getAttribute('data-drupal-selector');
    const match = selector.match(/edit-(.*)-items/);
    return match ? match[1] : null;
  }

  // Reset and rebuild product rows mapping
  rebuildProductRows() {
    this.productRows.clear();
    const rows = this.form.querySelectorAll('div.product-row table tr');
    rows.forEach(row => {
      const productId = this.getProductId(row);
      if (productId) {
        if (!this.productRows.has(productId)) {
          this.productRows.set(productId, []);
        }
        this.productRows.get(productId).push(row);
      }
    });
    this.log('Rebuilt product rows:', Array.from(this.productRows.keys()));
  }

  // Initialize the calculator
  initialize() {
    this.removeEventListeners();
    this.rebuildProductRows();
    this.attachEventListeners();
    this.updatePriceDisplay();
  }

  removeEventListeners() {
    const quantityInputs = this.form.querySelectorAll('.form-number');
    quantityInputs.forEach(input => {
      input.removeEventListener('input', this.boundInputHandler);
      input.removeEventListener('change', this.boundInputHandler);
    });

    if (this.observer) {
      this.observer.disconnect();
    }
  }

  handleInput(event) {
    this.log('Input event triggered:', event.type);
    this.updatePriceDisplay();
  }

  attachEventListeners() {
    // Attach to all quantity inputs
    const quantityInputs = this.form.querySelectorAll('.form-number');
    quantityInputs.forEach(input => {
      input.addEventListener('input', this.boundInputHandler);
      input.addEventListener('change', this.boundInputHandler);
      this.log('Attached listeners to input:', input);
    });

    // Handle newly added rows
    this.observer = new MutationObserver(mutations => {
      let hasNewRows = false;

      mutations.forEach(mutation => {
        mutation.addedNodes.forEach(node => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            // Check if this node or any of its children are new rows
            const newRows = node.matches('div.product-row table tr') ?
              [node] :
              Array.from(node.querySelectorAll('div.product-row table tr'));

            if (newRows.length > 0) {
              hasNewRows = true;
            }
          }
        });
      });

      if (hasNewRows) {
        this.log('New rows detected, rebuilding product rows and reattaching event listeners');
        this.rebuildProductRows();

        // Reattach event listeners to all quantity inputs
        const allQuantityInputs = this.form.querySelectorAll('.form-number');
        allQuantityInputs.forEach(input => {
          input.removeEventListener('input', this.boundInputHandler);
          input.removeEventListener('change', this.boundInputHandler);
          input.addEventListener('input', this.boundInputHandler);
          input.addEventListener('change', this.boundInputHandler);
        });

        this.updatePriceDisplay();
      }
    });

    this.observer.observe(this.form, {
      childList: true,
      subtree: true
    });
  }

  getPriceForQuantity(productId, quantity) {
    const prices = PRODUCT_PRICES[productId];
    if (!prices) {
      this.log(`No pricing found for product: ${productId}`);
      return 0;
    }

    const rangeIndex = QUANTITY_RANGES.findIndex(range =>
      quantity >= range.min && quantity <= range.max
    );

    const price = rangeIndex !== -1 ? prices[rangeIndex] : 0;
    this.log(`Price for ${productId} (quantity: ${quantity}): $${price}`);
    return price;
  }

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

  calculateTotalPrice() {
    this.log('Calculating total price...');

    let orderSummary = {
      products: {},
      totalPrice: 0
    };

    for (const [productId, rows] of this.productRows) {
      const productCalc = this.calculateProductPrice(productId);
      orderSummary.products[productId] = productCalc;
      orderSummary.totalPrice += productCalc.totalPrice;

      rows.forEach((row, index) => {
        const quantityInput = row.querySelector('.form-number');
        const quantity = parseInt(quantityInput?.value) || 0;
        const rowTotal = quantity * productCalc.pricePerUnit;

        const totalCostInput = row.querySelector('input[name$="[total_cost]"]');
        if (totalCostInput) {
          totalCostInput.value = rowTotal.toFixed(2);
          this.log(`Updated row ${index} total for ${productId}: $${rowTotal.toFixed(2)}`);
        }
      });
    }

    this.log('Order summary:', orderSummary);
    return orderSummary;
  }

  updatePriceDisplay() {
    const summary = this.calculateTotalPrice();

    const grandTotalElement = this.form.querySelector('#grand-total');
    if (grandTotalElement) {
      grandTotalElement.value = `$${summary.totalPrice.toFixed(2)}`;
      this.log('Updated grand total:', summary.totalPrice.toFixed(2));
    }
  }
}

// Example usage:
// const calculator = new OrderCalculator('#your-form-id');
// calculator.initialize();
