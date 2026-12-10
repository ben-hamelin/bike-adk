/**
 * Full Width Photo Gallery JavaScript
 * Initializes Swiper galleries
 */

(function ($, Drupal, once) {
  'use strict';

  /**
   * Initialize photo galleries.
   */
  Drupal.behaviors.fullwidthPhotoGallery = {
    attach: function (context, settings) {

      // Initialize full width gallery (multiple slides view)
      once('fullwidth-gallery', '.fullwidth-photo-gallery .fullwidth-swiper', context).forEach(function (element) {
        new Swiper(element, {
          loop: true,
          navigation: {
            nextEl: '.fullwidth-photo-gallery .swiper-button-next',
            prevEl: '.fullwidth-photo-gallery .swiper-button-prev',
          },
          pagination: {
            el: '.fullwidth-photo-gallery .swiper-pagination',
            clickable: true,
          },
          slidesPerView: 1.2,
          spaceBetween: 20,
          centeredSlides: true,
          breakpoints: {
            640: {
              slidesPerView: 1.5,
              spaceBetween: 24,
            },
            900: {
              slidesPerView: 2.2,
              spaceBetween: 28,
            },
            1200: {
              slidesPerView: 3.2,
              spaceBetween: 32,
            }
          }
        });
      });
    }
  };

})(jQuery, Drupal, once);
