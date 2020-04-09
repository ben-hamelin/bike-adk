(function ($, Drupal) {
  'use strict';

  Drupal.behaviors.bikeadk_events = {
    attach: function(context, settings) {

      // ----------------- Variables

      var wrapper   = $(".tabs");
      var tabs      = wrapper.find(".tab");
      var tabToggle = wrapper.find(".tab-toggle");

// ----------------- Functions

      function openTab() {
        var content     = $(this).parent().next(".content"),
          activeItems = wrapper.find(".active");

        if(!$(this).hasClass('active')) {
          $(this).add(content).add(activeItems).toggleClass('active');
          wrapper.css('min-height', content.outerHeight());
        }
      };

// ----------------- Interactions

      tabToggle.on('click', openTab);

// ----------------- Constructor functions


      $(document).ready(function() {
        tabToggle.first().trigger('click');
      });
    }
  };

}(jQuery, Drupal));

// BEN CUSTOM
function openRegistration() {
  if (document.getElementById('registration_action') != null) {
    document.getElementById('registration_action').click();
  }
}
