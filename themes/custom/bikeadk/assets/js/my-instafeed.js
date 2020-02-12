var userFeed = new Instafeed({
  get: 'user',
  userId: '8987997106',
  clientId: '924f677fa3854436947ab4372ffa688d',
  accessToken: '8987997106.924f677.8555ecbd52584f41b9b22ec1a16dafb9',
  resolution: 'standard_resolution',
  
  /*template: '<a href="{{link}}" target="_blank" id="{{id}}"><img src="{{image}}" /></a>',*/
  
  template: '<div class="grid-item sequence-anim-item fade-up-in"><a href="{{link}}" target="_blank"><div class="img-featured-container"><i class="social-icon fab fa-instagram"></i><div class="img-backdrop"></div><div class="description-container"><p class="caption">{{caption}}</p><span class="likes"><i class="fas fa-heart"></i> {{likes}}</span><span class="comments"><i class="fas fa-comment-lines"></i> {{comments}}</span></div><img src="{{image}}" class="img-responsive"></div></a></div>',
  
  sortBy: 'most-recent',
  limit: 6,
  links: false
});
userFeed.run();