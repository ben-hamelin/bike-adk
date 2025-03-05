// Standard quantity ranges for all products
const QUANTITY_RANGES = [
  { min: 1, max: 24 },
  { min: 25, max: 49 },
  { min: 50, max: 99 },
  { min: 100, max: Infinity }
];

// Updated product pricing data to include variations
// Format: { productId: { default: [prices], variations: { variation1: [prices], variation2: [prices] } } }
const PRODUCT_PRICES = {
  'roadie-jersey': {
    default: [58, 55, 52, 48],  // Default prices correspond to QUANTITY_RANGES
    variations: {
      'short-sleeve': [58, 55, 52, 48],
      'long-sleeve': [65, 62, 59, 52]
    }
  },
  'mtb-jersey': {
    default: [58, 55, 52, 48],  // Default prices correspond to QUANTITY_RANGES
  },
  't-grit-gravel': {
    default: [17, 15, 13, 11],  // Default prices correspond to QUANTITY_RANGES
  },
  'lightning-bolt-unisex': {
    default: [17, 15, 13, 11],  // Default prices correspond to QUANTITY_RANGES
  },
  'bikeadk-logo': {
    default: [17, 15, 13, 11],  // Default prices correspond to QUANTITY_RANGES
  },
  'bright-idea': {
    default: [17, 15, 13, 11],  // Default prices correspond to QUANTITY_RANGES
  },
  'rail-trail': {
    default: [17, 15, 13, 11],  // Default prices correspond to QUANTITY_RANGES
  },
  'grit-gravel-full-zip': {
    default: [35, 33, 30, 30],  // Default prices correspond to QUANTITY_RANGES
  },
  'logo-hoodie-pullover': {
    default: [40, 38, 35, 35],  // Default prices correspond to QUANTITY_RANGES
  },
  'carhartt-dad': {
    default: [25, 22, 22, 22],  // Default prices correspond to QUANTITY_RANGES
  },
  'camper-cap': {
    default: [17, 15, 15, 15],  // Default prices correspond to QUANTITY_RANGES
  },
  'trucker-snapback': {
    default: [17, 15, 15, 15],  // Default prices correspond to QUANTITY_RANGES
  },
  'six-inch-cup': {
    default: [13, 12, 11, 10],  // Default prices correspond to QUANTITY_RANGES
  },
  '4-inch-cuff': {
    default: [11, 10, 9, 8],  // Default prices correspond to QUANTITY_RANGES
  },
  'transfer': {
    default: [3, 2.50, 2.25, 2],  // Default prices correspond to QUANTITY_RANGES
  },
  'die-cut': {
    default: [3, 2.50, 2.25, 2],  // Default prices correspond to QUANTITY_RANGES
  },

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

  // Get the variation for a specific row based on the select field naming convention
  getProductVariation(row) {
    const productId = this.getProductId(row);
    if (!productId) return 'default';

    // Find variation select fields using the naming pattern PRODUCT_NAME[items][0][variation_SOMETHING]
    const variationPattern = new RegExp(`[a-z\-_]\\[items\\]\\[\\d+\\]\\[variation_`);
    const selects = row.querySelectorAll('select');

    for (const select of selects) {
      if (select.name && variationPattern.test(select.name)) {
        const value = select.value;
        this.log(`Found variation for ${productId}: ${value}`);
        return value || 'default';
      }
    }

    return 'default'; // Return default if no variation is found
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

    // Also remove variation selectors event listeners
    const variationSelects = this.form.querySelectorAll('select');
    variationSelects.forEach(select => {
      if (select.name && select.name.includes('[variation_')) {
        select.removeEventListener('change', this.boundInputHandler);
      }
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

    // Attach to variation selectors - using the naming pattern
    const variationSelects = this.form.querySelectorAll('select');
    variationSelects.forEach(select => {
      if (select.name && select.name.includes('[variation_')) {
        select.addEventListener('change', this.boundInputHandler);
        this.log('Attached listeners to variation selector:', select);
      }
    });

    // Handle newly added rows
    this.observer = new MutationObserver(mutations => {
      let hasNewRows = false;
      let hasVariationChanges = false;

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

            // Check for new variation selectors
            if (node.querySelectorAll) {
              const selects = node.querySelectorAll('select');
              for (const select of selects) {
                if (select.name && select.name.includes('[variation_')) {
                  hasVariationChanges = true;
                  break;
                }
              }
            }
          }
        });

        // Check for changes to select elements (like value changes)
        if (mutation.type === 'attributes' &&
          mutation.attributeName === 'value' &&
          mutation.target.tagName === 'SELECT' &&
          mutation.target.name &&
          mutation.target.name.includes('[variation_')) {
          hasVariationChanges = true;
        }
      });

      if (hasNewRows || hasVariationChanges) {
        this.log('New rows or variation changes detected, rebuilding and reattaching event listeners');
        this.rebuildProductRows();

        // Reattach event listeners to all quantity inputs
        const allQuantityInputs = this.form.querySelectorAll('.form-number');
        allQuantityInputs.forEach(input => {
          input.removeEventListener('input', this.boundInputHandler);
          input.removeEventListener('change', this.boundInputHandler);
          input.addEventListener('input', this.boundInputHandler);
          input.addEventListener('change', this.boundInputHandler);
        });

        // Reattach event listeners to all variation selectors
        const allVariationSelects = this.form.querySelectorAll('select');
        allVariationSelects.forEach(select => {
          if (select.name && select.name.includes('[variation_')) {
            select.removeEventListener('change', this.boundInputHandler);
            select.addEventListener('change', this.boundInputHandler);
          }
        });

        this.updatePriceDisplay();
      }
    });

    this.observer.observe(this.form, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['value']
    });
  }

  getPriceForQuantity(productId, quantity, variation = 'default') {
    const productData = PRODUCT_PRICES[productId];
    if (!productData) {
      this.log(`No pricing found for product: ${productId}`);
      return 0;
    }

    // Get the appropriate price list - either for the specific variation or the default
    let prices;
    if (variation !== 'default' && productData.variations && productData.variations[variation]) {
      prices = productData.variations[variation];
      this.log(`Using variation pricing for ${productId}, variation: ${variation}`);
    } else {
      prices = productData.default;
      this.log(`Using default pricing for ${productId}`);
    }

    const rangeIndex = QUANTITY_RANGES.findIndex(range =>
      quantity >= range.min && quantity <= range.max
    );

    const price = rangeIndex !== -1 ? prices[rangeIndex] : 0;
    this.log(`Price for ${productId} (variation: ${variation}, quantity: ${quantity}): $${price}`);
    return price;
  }

  calculateProductPrice(productId) {
    const rows = this.productRows.get(productId) || [];

    // First, calculate the total quantity across all variations
    let totalQuantity = 0;

    // Create variation groups
    const variationGroups = {};

    // First pass: organize rows by variation and sum up total quantity
    rows.forEach(row => {
      const variation = this.getProductVariation(row);
      const quantityInput = row.querySelector('.form-number');
      const quantity = parseInt(quantityInput?.value) || 0;

      totalQuantity += quantity;

      if (!variationGroups[variation]) {
        variationGroups[variation] = {
          quantity: 0,
          rows: []
        };
      }

      variationGroups[variation].quantity += quantity;
      variationGroups[variation].rows.push({
        row,
        quantity
      });
    });

    this.log(`Total quantity for ${productId} across all variations: ${totalQuantity}`);

    // Determine the price tier based on the total quantity
    const rangeIndex = QUANTITY_RANGES.findIndex(range =>
      totalQuantity >= range.min && totalQuantity <= range.max
    );

    // Now calculate prices for each variation group using the SAME quantity tier
    let totalPrice = 0;

    for (const [variation, group] of Object.entries(variationGroups)) {
      // Use the total quantity to determine the price tier, but apply it to this variation's specific pricing
      const pricePerUnit = this.getPriceForQuantity(productId, totalQuantity, variation);
      group.pricePerUnit = pricePerUnit;
      group.totalPrice = group.quantity * pricePerUnit;

      totalPrice += group.totalPrice;

      // Update the price for each row in this variation
      group.rows.forEach(({ row, quantity }) => {
        const rowTotal = quantity * pricePerUnit;
        const totalCostInput = row.querySelector('input[name$="[total_cost]"]');
        if (totalCostInput) {
          totalCostInput.value = rowTotal.toFixed(2);
          this.log(`Updated row total for ${productId} (${variation}): $${rowTotal.toFixed(2)}`);
        }
      });
    }

    return {
      quantity: totalQuantity,
      variationGroups,
      totalPrice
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

// Usage:
const calculator = new OrderCalculator('#webform-submission-wholesale-order-form-add-form');
calculator.initialize();


jQuery(document).ready(function() {

  /**
   * FIELDSET TOGGLE
   */
  jQuery( '#edit-main-product-container fieldset').addClass('collapse');
  jQuery( '#edit-main-product-container legend' ).click(function() {
    jQuery( this ).closest( '#edit-main-product-container fieldset' ).toggleClass( 'collapse' );
  });

}); // document ready

function loadScript(src, type = 'script') {
  return new Promise((resolve, reject) => {
    let element;

    if (type === 'stylesheet') {
      element = document.createElement('link');
      element.rel = 'stylesheet';
      element.href = src;
      element.onload = () => resolve(src);
    } else {
      element = document.createElement('script');
      element.src = src;
      element.async = true;
    }

    element.onerror = () => reject(new Error(`Failed to load ${src}`));

    if (type === 'script') {
      element.onload = () => resolve(src);
    }

    document.head.appendChild(element);
  });
}


// Initialize Swiper image gallery
function swiperInit() {

  // Code that depends on Swiper.js
  if (window.Swiper) {
    const myCustomSlider = document.querySelectorAll('.gallery-top');
    const myCustomGalleryThumbs = document.querySelectorAll('.thumbs-class');

    for (i = 0; i < myCustomSlider.length; i++) {

      myCustomSlider[i].classList.add('gallery-top-' + i);
      myCustomGalleryThumbs[i].classList.add('thumbs-class-' + i);

      var galleryThumbs = new Swiper('.thumbs-class-' + i , {
        spaceBetween: 10,
        slidesPerView: 4,
        freeMode: true,
        watchSlidesVisibility: true,
        watchSlidesProgress: true,
      });

      var galleryTop = new Swiper('.gallery-top-' + i, {
        spaceBetween: 10,
        thumbs: {
          swiper: galleryThumbs
        }
      });
    }
  }
}


async function loadDependencies() {
  try {
    // Load CSS first
    await loadScript('https://unpkg.com/swiper/swiper-bundle.min.css', 'stylesheet');

    // Then load JS files in sequence
    await loadScript('https://unpkg.com/swiper/swiper-bundle.min.js');

    // Confirm all scripts are loaded
    console.log('All dependencies loaded successfully');

    // Run your dependent code here
    swiperInit();
  } catch (error) {
    console.error('Error loading dependencies:', error);
  }
}

// Start loading dependencies when DOM is ready
document.addEventListener('DOMContentLoaded', loadDependencies);
