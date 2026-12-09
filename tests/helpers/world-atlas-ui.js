'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const H = require('../../engine/game.js');

// A DOM boundary for the map/window integration. Layout and actual gestures are
// checked in Chromium; these nodes model replacement, focus and delegated events.
function fixture({zone=0, realm=3}={}) {
  const document = {activeElement:null};
  const camel = key => key.slice(5).replace(/-([a-z])/g, (_,c) => c.toUpperCase());
  class Element {
    constructor(attrs={}, tag='div') {
      this.attrs=attrs; this.tagName=tag.toUpperCase(); this.dataset={}; this.nodes=[]; this.listeners={}; this.parentElement=null;
      this.scrollTop=this.scrollLeft=0; this.clientWidth=600; this.clientHeight=400; this.writes=0;
      this.disabled=Object.hasOwn(attrs,'disabled'); this.hidden=Object.hasOwn(attrs,'hidden');
      for(const [key,value] of Object.entries(attrs)) if(key.startsWith('data-'))this.dataset[camel(key)]=value;
      const properties={}; this.style={setProperty(k,v){properties[k]=String(v);},getPropertyValue:k=>properties[k]||'',removeProperty(k){delete properties[k];}};
      const classes=new Set((attrs.class||'').split(/\s+/));
      this.classList={contains:c=>classes.has(c),add:c=>classes.add(c),remove:c=>classes.delete(c),
        toggle(c,on=!classes.has(c)){if(on)classes.add(c);else classes.delete(c);}};
    }
    matches(selector) {
      if(selector.includes(','))return selector.split(',').some(part=>this.matches(part.trim()));
      const tag=selector.match(/^[a-z][\w-]*/i);if(tag&&this.tagName!==tag[0].toUpperCase())return false;
      const id=selector.match(/#([\w-]+)/);if(id&&this.attrs.id!==id[1])return false;
      for(const [,cls] of selector.matchAll(/\.([\w-]+)/g))if(!this.classList.contains(cls))return false;
      for(const [,key,value] of selector.matchAll(/\[([\w-]+)(?:="([^"]*)")?\]/g)) {
        const actual=key.startsWith('data-')?this.dataset[camel(key)]:this.attrs[key];
        if(actual===undefined||(value!==undefined&&actual!==value))return false;
      }
      return true;
    }
    querySelectorAll(selector){return this.nodes.flatMap(n=>[n,...n.querySelectorAll(selector)]).filter(n=>n.matches(selector));}
    querySelector(selector){return this.querySelectorAll(selector)[0]||null;}
    closest(selector){return this.matches(selector)?this:this.parentElement?.closest(selector)||null;}
    contains(el){return el===this||this.nodes.some(n=>n.contains(el));}
    hasAttribute(key){return key.startsWith('data-')?this.dataset[camel(key)]!==undefined:Object.hasOwn(this.attrs,key);}
    getAttribute(key){return key.startsWith('data-')?this.dataset[camel(key)]:this.attrs[key]??null;}
    setAttribute(key,value){this.attrs[key]=String(value);if(key.startsWith('data-'))this.dataset[camel(key)]=String(value);}
    addEventListener(type,fn){this.listeners[type]=fn;}
    focus(){document.activeElement=this;}
    getBoundingClientRect(){return {left:0,top:0,width:this.clientWidth,height:this.clientHeight};}
    setPointerCapture(){} releasePointerCapture(){} hasPointerCapture(){return true;}
    set innerHTML(html){
      if(this.contains(document.activeElement))document.activeElement=null;
      this.writes++;this.nodes=[];this.html=String(html);
      if(!this.classList.contains('world-atlas')&&html.includes('class="world-atlas"')){
        const match=html.match(/<section class="world-atlas"([^>]*)>/);
        const attrs={class:'world-atlas'};
        for(const [,key,value]of(match?.[1]||'').matchAll(/([\w-]+)(?:="([^"]*)")?/g))attrs[key]=value||'';
        const host=new Element(attrs);host.parentElement=this;host.innerHTML=html.replace(/<section class="world-atlas"[^>]*>/,'');this.nodes=[host];return;
      }
      for(const [,tag,raw]of html.matchAll(/<([a-z][\w-]*)([^>]*)>/gi)){
        const attrs={};for(const [,key,value]of raw.matchAll(/([\w-]+)(?:="([^"]*)")?/g))attrs[key]=value||'';
        const node=new Element(attrs,tag);node.parentElement=this;this.nodes.push(node);
      }
    }
    get innerHTML(){return this.html||'';}
  }
  const body=new Element();document.querySelector=s=>body.querySelector(s);
  const s={realm,zone,exploration:{active:null},sect:{joined:false,id:''},created:true};
  const calls={render:0,mount:0,update:0,timers:0,commands:[]};
  const UI={kit:{$:()=>null,esc:s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;')},logPanel:{},tabState:{world:'map'},
    s:()=>s,session:{playerId:'player-a'},updateTimers:()=>calls.timers++,command:(...args)=>calls.commands.push(args)};
  const env={HU_UI:UI,HU_GAME:H,document,HU_ASSETS:{
    worldOf:id=>id<5?'ha_gioi':id<9?'linh_gioi':'tien_gioi',
    WORLD_NAME:{ha_gioi:'Hạ Giới',linh_gioi:'Linh Giới',tien_gioi:'Tiên Giới'},
    MAPS:{
      ha_gioi:'media/assets/maps/runtime/ha_gioi.webp',
      linh_gioi:'media/assets/maps/runtime/linh_gioi.webp',
      tien_gioi:'media/assets/maps/runtime/tien_gioi.webp'
    }
  },requestAnimationFrame:fn=>fn()};env.window=env;
  for(const file of ['client/ui/windows.js','client/ui/world-atlas-data.js','client/ui/world-map-camera.js','client/ui/world-map.js']){
    const source=path.join(__dirname,'../..',file);if(fs.existsSync(source))vm.runInNewContext(require('./client-source.js').clientSource(source),env,{filename:file});
  }
  const def={id:'world',tabs:[{id:'map'},{id:'shop'}],
    render(tab){calls.render++;return tab==='map'?UI.worldMap.render():'<div class="shop"></div>';},
    mount(tab){calls.mount++;if(tab==='map')UI.worldMap.mount();},
    update(tab){calls.update++;if(tab==='map')UI.worldMap.update();},signature:tab=>tab};
  const w={body,el:new Element(),def};UI.wins.map.set('world',w);UI.wins.render('world');
  const host=()=>body.querySelector('.world-atlas');
  const event=(type,target,values={})=>{const e={type,target,detail:1,preventDefault(){this.prevented=true;},stopPropagation(){this.stopped=true;},...values};host().listeners[type]?.(e);return e;};
  const click=selector=>{const node=host().querySelector(selector);if(!node)throw Error('Missing '+selector);node.focus();return event('click',node);};
  const level=n=>event('keydown',host().querySelector('.atlas-viewport'),{key:String(n)});
  return {UI,s,calls,body,document,w,host,click,event,level,Element,env};
}
module.exports={fixture};
