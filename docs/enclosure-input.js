"use strict";

const EnclosureInput = (() => {
  function inside(points, target) {
    let result = false;
    for (let i=0, j=points.length-1; i<points.length; j=i++) {
      const [x,y] = points[i], [u,v] = points[j];
      if ((y>target[1]) !== (v>target[1]) && target[0] < x+(u-x)*(target[1]-y)/(v-y)) result = !result;
    }
    return result;
  }

  function selection(points, targets, closingDistance = 22) {
    if (points.length < 4) return null;
    const first = points[0], last = points.at(-1);
    if (Math.hypot(last[0]-first[0],last[1]-first[1]) > closingDistance) return null;
    const doubleArea = points.reduce((sum,[x,y],i) => {
      const [u,v] = points[(i+1)%points.length];
      return sum+x*v-y*u;
    },0);
    if (Math.abs(doubleArea) < 200) return null;
    return targets.filter(({center})=>inside(points,center)).map(({id})=>id);
  }

  function attach(svg, objects, onLoop) {
    const trail = svg.querySelector("polyline");
    let active = null;
    const point = event => [event.clientX,event.clientY];
    function paint(points) {
      const rect = svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      trail.setAttribute("points",points.map(([x,y])=>
        ((x-rect.left)*1000/rect.width)+","+((y-rect.top)*1000/rect.height)).join(" "));
    }
    svg.addEventListener("pointerdown",event => {
      if (active || !event.isPrimary || event.button!==0) return;
      event.preventDefault();
      active = {id:event.pointerId,points:[point(event)]};
      svg.setPointerCapture(event.pointerId);
      paint(active.points);
    });
    svg.addEventListener("pointermove",event => {
      if (active?.id!==event.pointerId) return;
      active.points.push(point(event));
      paint(active.points);
    });
    function finish(event, cancelled) {
      if (active?.id!==event.pointerId) return;
      const points = active.points;
      active = null;
      paint([]);
      if (cancelled) return;
      event.preventDefault();
      points.push(point(event));
      const targets = [...objects].map(element => {
        const rect = element.getBoundingClientRect();
        return {id:Number(element.dataset.encloseObject), center:[rect.left+rect.width/2,rect.top+rect.height/2]};
      });
      onLoop(selection(points,targets));
    }
    svg.addEventListener("pointerup",event=>finish(event,false));
    svg.addEventListener("pointercancel",event=>finish(event,true));
    svg.addEventListener("lostpointercapture",event=>finish(event,true));
  }

  return {selection,attach};
})();

if (typeof module !== "undefined") module.exports = EnclosureInput;
