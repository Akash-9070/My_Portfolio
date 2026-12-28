/* The blackboard photo starts close on the chalk engine and pulls back as it scrolls into view. */
{
  const img = document.querySelector('.photos img');
  Site.add('photos', { still: 1, draw(p) { img.style.transform = `scale(${Site.lerp(1.9, 1, Site.inOut(p, .12, .5))})`; } });
}
