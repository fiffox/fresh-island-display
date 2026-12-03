const LATITUDE = 53.404464;
const LONGITUDE = -1.387325;
const LOCATION_NAME = "Sheffield, S9 1XA";
const WEATHER_REFRESH_MS = 30 * 60 * 1000;

const weatherCodes = {
  0:"Clear sky",1:"Mainly clear",2:"Partly cloudy",3:"Overcast",45:"Fog",48:"Rime fog",
  51:"Light drizzle",53:"Drizzle",55:"Heavy drizzle",56:"Freezing drizzle",57:"Freezing drizzle",
  61:"Light rain",63:"Rain",65:"Heavy rain",66:"Freezing rain",67:"Freezing rain",
  71:"Light snow",73:"Snow",75:"Heavy snow",77:"Snow grains",
  80:"Rain showers",81:"Rain showers",82:"Heavy showers",85:"Snow showers",86:"Heavy snow showers",
  95:"Thunderstorm",96:"Thunderstorm",99:"Thunderstorm"
};

function updateClock(){
  const now=new Date();
  clock.textContent=now.toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit",hour12:false});
  weekday.textContent=now.toLocaleDateString("en-GB",{weekday:"long"});
  date.textContent=now.toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"});
}

function animatedWeatherIcon(code,isDay=1){
  let name="cloudy";
  if(code===0) name=isDay?"clear-day":"clear-night";
  else if(code===1||code===2) name=isDay?"partly-day":"partly-night";
  else if(code===3||code===45||code===48) name="cloudy";
  else if([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code)) name="rain";
  else if([71,73,75,77,85,86].includes(code)) name="snow";
  else if([95,96,99].includes(code)) name="storm";
  return `<img class="weather-image" src="weather-icons/${name}.svg" alt="" aria-hidden="true">`;
}

function setWeatherAmbience(code,isDay){
  document.body.className="";
  let c="weather-cloudy";
  if(code===0||code===1)c="weather-clear";
  else if([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code))c="weather-rain";
  else if([71,73,75,77,85,86].includes(code))c="weather-snow";
  else if([95,96,99].includes(code))c="weather-storm";
  document.body.classList.add(c);
  if(!isDay)document.body.classList.add("weather-night");
}

function shortTime(iso){return iso?iso.slice(11,16):"--:--"}
function windDirection(deg){const d=["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"];return d[Math.round(deg/22.5)%16]}

async function loadWeather(){
  const params=new URLSearchParams({
    latitude:LATITUDE,longitude:LONGITUDE,
    current:"temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,surface_pressure,visibility,wind_speed_10m,wind_direction_10m",
    daily:"weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset",
    timezone:"auto",forecast_days:"6",wind_speed_unit:"kmh"
  });
  try{
    status.textContent="Updating weather…";
    const r=await fetch(`https://api.open-meteo.com/v1/forecast?${params}&_=${Date.now()}`,{cache:"no-store"});
    if(!r.ok)throw new Error(r.status);
    const data=await r.json(),c=data.current;
    setWeatherAmbience(c.weather_code,c.is_day);
    document.getElementById("location-name").textContent=LOCATION_NAME;
    document.getElementById("current-temp").textContent=Math.round(c.temperature_2m);
    document.getElementById("current-icon").innerHTML=animatedWeatherIcon(c.weather_code,c.is_day);
    document.getElementById("condition").textContent=weatherCodes[c.weather_code]||"Weather";
    document.getElementById("feels-like").textContent=Math.round(c.apparent_temperature);
    document.getElementById("wind").textContent=`${windDirection(c.wind_direction_10m)} ${Math.round(c.wind_speed_10m)} km/h`;
    document.getElementById("humidity").textContent=`${Math.round(c.relative_humidity_2m)}%`;
    document.getElementById("pressure").textContent=`${Math.round(c.surface_pressure)} hPa`;
    document.getElementById("visibility").textContent=`${Math.round((c.visibility||0)/1000)} km`;
    document.getElementById("sunrise").textContent=shortTime(data.daily.sunrise[0]);
    document.getElementById("sunset").textContent=shortTime(data.daily.sunset[0]);

    forecast.innerHTML="";
    for(let i=1;i<Math.min(6,data.daily.time.length);i++){
      const d=new Date(`${data.daily.time[i]}T12:00:00`);
      const el=document.createElement("div");
      el.className="forecast-day";
      el.innerHTML=`<div class="forecast-name">${d.toLocaleDateString("en-GB",{weekday:"long"})}</div>
      <div class="forecast-date">${d.toLocaleDateString("en-GB",{day:"numeric",month:"short"}).toUpperCase()}</div>
      <div class="forecast-icon">${animatedWeatherIcon(data.daily.weather_code[i],1)}</div>
      <div class="forecast-temps">${Math.round(data.daily.temperature_2m_max[i])}°<span class="low">${Math.round(data.daily.temperature_2m_min[i])}°</span></div>
      <div class="rain"><span>◊</span>${data.daily.precipitation_probability_max[i]??0}%</div>`;
      forecast.appendChild(el);
    }
    status.textContent=`Live weather • Updated ${new Date().toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})}`;
  }catch(e){
    console.error(e);
    status.textContent="Weather unavailable • Retrying automatically";
  }
}
function fitDashboard(){document.documentElement.style.setProperty("--scale",Math.min(innerWidth/1280,innerHeight/800))}
updateClock();setInterval(updateClock,1000);fitDashboard();addEventListener("resize",fitDashboard);
loadWeather();setInterval(loadWeather,WEATHER_REFRESH_MS);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)loadWeather()});
setTimeout(()=>location.reload(),6*60*60*1000);




function runGlassSwish(){
  const sweep=document.querySelector(".glass-swish");
  if(!sweep)return;
  sweep.classList.remove("is-sweeping");
  void sweep.offsetWidth;
  sweep.classList.add("is-sweeping");
  window.setTimeout(()=>sweep.classList.remove("is-sweeping"),2600);
}

// Immediate visual proof after loading, then every 30 seconds.
window.setTimeout(runGlassSwish,1000);
window.setInterval(runGlassSwish,10000);


// December-only overlays, driven by a simple timer rather than CSS animations.
(function(){
  var flight=document.querySelector('.christmas-flight'), sleigh=flight.querySelector('img');
  var snow=document.querySelector('.christmas-snow'), trees=document.querySelector('.christmas-trees'), layer=document.querySelector('.christmas-flakes');
  var flakes=layer.querySelectorAll('span'), treeImages=trees.querySelectorAll('img'), specs=[], started=0, active=false;
  function season(){try{return new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',month:'numeric'}).format(new Date())==='12';}catch(e){return new Date().getMonth()===11;}}
  function prop(el,key){return el.style.getPropertyValue(key);}
  for(var i=0;i<flakes.length;i++){var f=flakes[i]; specs.push({x:parseFloat(prop(f,'--x'))/100,size:parseFloat(prop(f,'--size')),duration:parseFloat(prop(f,'--duration'))*1000,delay:parseFloat(prop(f,'--delay'))*1000,drift:parseFloat(prop(f,'--drift'))});f.style.fontSize=specs[i].size+'px';}
  function resizeTrees(){for(var i=0;i<treeImages.length;i++){var t=treeImages[i];t.style.left=prop(t,'--tree-x');t.style.width=Math.min(64,Math.max(32,innerWidth*.05))*parseFloat(prop(t,'--tree-size'))+'px';}}
  function sync(){var on=season();if(on&&!active){started=Date.now();resizeTrees();}active=on;snow.hidden=trees.hidden=layer.hidden=!on;if(!on)flight.hidden=true;}
  function tick(){if(!active)return;var elapsed=Date.now()-started,w=innerWidth,h=innerHeight;
    for(var i=0;i<flakes.length;i++){var s=specs[i],p=((elapsed-s.delay)%s.duration)/s.duration;flakes[i].style.left=(s.x*w+s.drift*p)+'px';flakes[i].style.top=(-30+(h+60)*p)+'px';}
    var phase=elapsed%15000;flight.hidden=phase>=12000;if(!flight.hidden){var p=phase/12000,sw=sleigh.offsetWidth||Math.min(360,Math.max(220,w*.28));sleigh.style.left=(-sw+(w+sw)*p)+'px';sleigh.style.top=(h*(.32-.20*p-.07*Math.sin(p*Math.PI*2)))+'px';sleigh.style.opacity=String(Math.min(.88,p*12,(1-p)*12));}
  }
  sync();tick();setInterval(sync,1000);setInterval(tick,50);window.addEventListener('resize',resizeTrees);document.addEventListener('visibilitychange',sync);
})();

(function(){
 var root=document.getElementById('festive-extra'), lights=document.getElementById('festive-lights'), village=document.getElementById('festive-village'), walker=document.getElementById('festive-walker'), star=document.getElementById('festive-star'), count=document.getElementById('festive-count'), greeting=document.getElementById('festive-greeting'), hat=document.getElementById('festive-hat');
 var bulbs=[], glows=[], windows=[], colors=['#ff4141','#43e579','#58aaff','#ffd45b'], start=0, active=false;
 for(var i=0;i<40;i++){var b=document.createElement('i');b.style.backgroundColor=colors[i%4];b.style.boxShadow='0 0 9px 2px '+colors[i%4];lights.appendChild(b);bulbs.push(b);}
 var house='<path d="M10 34L50 4 90 34" fill="#8e3c32" stroke="#fff" stroke-width="7" stroke-linejoin="round"/><path d="M18 34H82V82H18Z" fill="#805041"/><path d="M44 54H58V82H44Z" fill="#432d25"/><g class="lit" fill="#ffd77b"><rect x="25" y="43" width="13" height="15"/><rect x="64" y="43" width="13" height="15"/></g><path d="M10 82H90" stroke="#fff" stroke-width="5" stroke-linecap="round"/>';
 var snowman='<g fill="#f5faff"><circle cx="50" cy="62" r="23"/><circle cx="50" cy="34" r="16"/></g><path d="M35 20H65V25H35Z M41 6H59V20H41Z" fill="#20232a"/><path d="M49 34L66 37 49 40Z" fill="#f79524"/><path d="M36 47H64L60 54H36Z" fill="#d7212c"/><g fill="#222"><circle cx="44" cy="31" r="2"/><circle cx="56" cy="31" r="2"/><circle cx="50" cy="61" r="2"/><circle cx="50" cy="70" r="2"/></g>';
 var gifts='<rect x="12" y="49" width="34" height="32" rx="2" fill="#c82232"/><path d="M29 49V81M12 59H46" stroke="#ffd56a" stroke-width="5"/><rect x="48" y="58" width="34" height="23" rx="2" fill="#27844d"/><path d="M65 58V81M48 65H82" stroke="#ffd56a" stroke-width="4"/>';
 function scene(x,art){var d=document.createElement('div');d.innerHTML='<svg viewBox="0 0 100 88" style="left:'+x+'%">'+art+'</svg>';village.appendChild(d.firstChild);}
 scene(17,house);scene(29,gifts);scene(39,snowman);scene(60,house);scene(72,gifts);scene(83,house);
 windows=village.querySelectorAll('.lit');
 var xs=[3,13,24,35,46,57,68,79,89,97];for(var j=0;j<xs.length;j++){for(var k=0;k<3;k++){var g=document.createElement('i');g.className='tree-glow';g.style.left='calc('+xs[j]+'% + '+((k-1)*7)+'px)';g.style.bottom=(14+k*7)+'px';village.appendChild(g);glows.push(g);}}
 function uk(){var d=new Date();try{var f=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',day:'numeric',month:'numeric'}).format(d).split('/');return [+f[0],+f[1]];}catch(e){return [d.getDate(),d.getMonth()+1];}}
 function sync(){var d=uk(),on=d[1]===12;if(on&&!active)start=Date.now();active=on;root.hidden=count.hidden=greeting.hidden=hat.hidden=!on;if(on){count.textContent=d[0]<25?(25-d[0])+' '+(d[0]===24?'day':'days')+' until Christmas':d[0]===25?'Merry Christmas!':'Happy festive season!';greeting.hidden=d[0]===25;}}
 function tick(){if(!active)return;var t=(Date.now()-start)/1000;for(var i=0;i<bulbs.length;i++)bulbs[i].style.opacity=.65+.35*Math.sin(t*1.4+i*.8);for(var j=0;j<glows.length;j++)glows[j].style.opacity=.45+.55*Math.abs(Math.sin(t*1.8+j*1.7));var night=document.body.className.indexOf('night')!==-1||new Date().getHours()>=17||new Date().getHours()<8;for(var k=0;k<windows.length;k++)windows[k].style.opacity=night?1:.65;
 var phase=t%70;walker.style.display=phase<20?'block':'none';if(phase<20){walker.textContent=Math.floor(t/70)%2?'🐧':'🦌';walker.style.left=(innerWidth-(innerWidth+60)*phase/20)+'px';walker.style.transform='translateY('+(-2*Math.abs(Math.sin(t*8)))+'px)';}
 var q=t%45;star.style.display=night&&q<2?'block':'none';if(night&&q<2){star.style.left=(innerWidth*(.4+.28*q))+'px';star.style.top=(innerHeight*(.035+.045*q))+'px';star.style.opacity=1-q/2;}}
 sync();tick();setInterval(sync,1000);setInterval(tick,100);document.addEventListener('visibilitychange',sync);
})();
