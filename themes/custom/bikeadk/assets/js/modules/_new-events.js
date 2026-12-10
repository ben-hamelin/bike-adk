/*---------------------------------------------------------------*/
/*--SLICK SLIDER-------------------------------------------------*/
/*---------------------------------------------------------------*/

  jQuery(document).ready(function(){
    "use strict";

    jQuery('.panel__feat-event-row__wrapper').slick({
      dots: false,
      speed: 300,
      slidesToShow: 1,
      slidesToScroll: 1,
      adaptiveHeight: true,
      cssEase: 'cubic-bezier(0.7, 0, 0.3, 1)',
      touchThreshold: 100,
      mobileFirst: true,
      nextArrow: '<i class="fal fa-chevron-circle-right"></i>',
      prevArrow: '<i class="fal fa-chevron-circle-left"></i>',
      responsive: [
        {
          breakpoint: 800,
          settings: {
            slidesToShow: 2,
            slidesToScroll: 1,
          }
        },
        {
          breakpoint: 1100,
          settings: {
            slidesToShow: 3,
            slidesToScroll: 1,
          }
        },
        {
          breakpoint: 1300,
          settings: {
            slidesToShow: 4,
            slidesToScroll: 1,
          }
        }
      ]
    });

    // Move the button
    var itm = document.getElementById("edit-submit-find-a-ride");
    if (itm !== null) {
      var cln = itm.cloneNode(true);
      var cln2 = itm.cloneNode(true);
      cln2.id = "edit-submit-find-a-ride2";

      if (jQuery("#edit-field-tags-target-id-1--wrapper").length) {
        document.getElementById("edit-field-tags-target-id-1--wrapper").appendChild(cln);
        document.getElementById("edit-tags--wrapper").appendChild(cln2);
        itm.remove();
      }
      else if (jQuery("dd fieldset.form-wrapper").length) {
        document.getElementById(jQuery("dd fieldset.form-wrapper").attr('id')).appendChild(itm);
      }
    }

    // See if there is a search result to scroll to.
    if (jQuery(".tab__section").length && document.location.search.indexOf("-tags") !== -1) {
      jQuery([document.documentElement, document.body]).animate({
        scrollTop: jQuery(".tab__section").offset().top
      }, 1000);
    }
  });

// Handle the hidden form field for mountain vs. road
function chooseType(type) {
  if (jQuery('#edit-field-type').length) {

    // mtn is 6, road is 5. If term ids change this needs to change.
    if (type == 'mountain') {
      jQuery('#edit-field-type').val('6');
    } else {
      jQuery('#edit-field-type').val('5');
    }
  }
}
