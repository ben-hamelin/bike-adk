/*---------------------------------------------------------------*/
/*--SLICK SLIDER-------------------------------------------------*/
/*---------------------------------------------------------------*/

  jQuery(document).ready(function(){
    "use strict";

    $('.panel__feat-event-row__wrapper').slick({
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
  });