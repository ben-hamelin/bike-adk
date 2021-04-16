/*---------------------------------------------------------------*/
/*--SLICK SLIDER-------------------------------------------------*/
/*---------------------------------------------------------------*/

  jQuery(document).ready(function(){
    "use strict";

    jQuery('.promo-slider--controller').slick({
      dots: true,
      speed: 300,
      slidesToShow: 1,
      slidesToScroll: 1,
      adaptiveHeight: true,
      cssEase: 'cubic-bezier(0.7, 0, 0.3, 1)',
      touchThreshold: 100,
      mobileFirst: true,
      nextArrow: '<i class="fal fa-chevron-circle-right"></i>',
      prevArrow: '<i class="fal fa-chevron-circle-left"></i>',
      autoplay: true,
      autoplaySpeed: 3500,
    });
  });
