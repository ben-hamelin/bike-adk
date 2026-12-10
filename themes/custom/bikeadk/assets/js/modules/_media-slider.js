(function($) {
  "use strict";

  /*---------------------------------------------------------------*/
  /*--SLICK SLIDER-------------------------------------------------*/
  /*---------------------------------------------------------------*/

  jQuery(document).ready(function(){



		// --- media-slider :: Mobile
    jQuery('.paragraph-media-gallery--mobile-controller').slick({
      lazyLoad: 'ondemand',
      dots: false,
      infinite: false,
      speed: 300,
      slidesToShow: 1,
      slidesToScroll: 1,
      cssEase: 'cubic-bezier(0.7, 0, 0.3, 1)',
      touchThreshold: 100,
      mobileFirst: true,
      nextArrow: '<i class="fal fa-arrow-circle-right"></i>',
      prevArrow: '<i class="fal fa-arrow-circle-left"></i>',
      responsive: [
        {
          breakpoint: 900,
          settings: {
            slidesToShow: 3,
            slidesToScroll: 1,
          }
        }
      ]
    });



    // --- media-slider :: Desktop
    jQuery('.paragraph-media-gallery--controller').slick({
      dots: false,
      infinite: false,
      speed: 300,
      slidesToShow: 1,
      slidesToScroll: 1,
      cssEase: 'cubic-bezier(0.7, 0, 0.3, 1)',
      touchThreshold: 100,
      mobileFirst: true,
      nextArrow: '<i class="fal fa-arrow-circle-right"></i>',
      prevArrow: '<i class="fal fa-arrow-circle-left"></i>',
      responsive: [
        {
          breakpoint: 960,
          settings: {
            variableWidth: true,
            //centerMode: true,
            slidesToShow: 3,
            slidesToScroll: 2,
          }
        }
      ]
    });

  });


})(jQuery);
