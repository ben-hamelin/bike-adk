/**
 * Full Width Photo Gallery JavaScript
 * Initializes Swiper galleries
 */

(function ($, Drupal) {
  'use strict';

  /**
   * Initialize photo galleries.
   */
  Drupal.behaviors.fullwidthPhotoGallery = {
    attach: function (context, settings) {
      // Initialize inline gallery (single slide view)
      $('.inline-photo-gallery .swiper', context).once('inline-gallery').each(function () {
        new Swiper(this, {
          loop: true,
          navigation: {
            nextEl: '.inline-photo-gallery .swiper-button-next',
            prevEl: '.inline-photo-gallery .swiper-button-prev',
          },
          pagination: {
            el: '.inline-photo-gallery .swiper-pagination',
            clickable: true,
          },
          slidesPerView: 1,
          spaceBetween: 10,
          centeredSlides: true,
          breakpoints: {
            640: { slidesPerView: 1 },
            1024: { slidesPerView: 1 }
          }
        });
      });

      // Initialize full width gallery (multiple slides view)
      $('.fullwidth-photo-gallery .fullwidth-swiper', context).once('fullwidth-gallery').each(function () {
        new Swiper(this, {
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

})(jQuery, Drupal);
