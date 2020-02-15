// ----------------- Variables

wrapper   = jQuery(".tabs");
tabs      = wrapper.find(".tab");
tabToggle = wrapper.find(".tab-toggle");

// ----------------- Functions

function openTab() {
	var content     = jQuery(this).parent().next(".content"),
		activeItems = wrapper.find(".active");

	if(!jQuery(this).hasClass('active')) {
		jQuery(this).add(content).add(activeItems).toggleClass('active');
		wrapper.css('min-height', content.outerHeight());
	}
};

// ----------------- Interactions

tabToggle.on('click', openTab);

// ----------------- Constructor functions


jQuery(document).ready(function() {
    tabToggle.first().trigger('click');
});

// BEN CUSTOM
function openRegistration() {
  if (document.getElementById('registration_action') != null) {
    document.getElementById('registration_action').click();
  }
}
