// --------------------------------------------------
// Media Gallery
// --------------------------------------------------



/*---------------------------------------------------------------*/
/*--SLICK SLIDER-------------------------------------------------*/
/*---------------------------------------------------------------*/

  jQuery(document).ready(function(){
    "use strict";

    // --- grouped promos :: Full Width
    jQuery('.media-gallery--controller').slick({
      dots: false,
      speed: 300,
      slidesToShow: 1,
      slidesToScroll: 1,
      cssEase: 'cubic-bezier(0.7, 0, 0.3, 1)',
      touchThreshold: 100,
      mobileFirst: true,
      nextArrow: '<i class="fal fa-long-arrow-left"></i>',
      prevArrow: '<i class="fal fa-long-arrow-right"></i>',
      responsive: [
        {
          breakpoint: 600,
          settings: {
            slidesToShow: 2,
            slidesToScroll: 1,
          }
        },
        {
          breakpoint: 960,
          settings: {
            slidesToShow: 3,
            slidesToScroll: 1
          }
        },
        {
          breakpoint: 1400,
          settings: {
            slidesToShow: 4,
            slidesToScroll: 1
          }
        }
      ]
    });

  });
