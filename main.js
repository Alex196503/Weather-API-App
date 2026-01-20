import countries from "https://esm.sh/i18n-iso-countries";
    document.addEventListener(('DOMContentLoaded'),async()=>{
         const autocompleteJs =  new autoComplete({
        selector:"#autoComplete",
        searchEngine:"strict",
        data:{
            src:
            async () => {
                try{
                    let req = await fetch('https://countriesnow.space/api/v0.1/countries/population/cities');
                    let cities = await req.json();
                    let cityRecieved = cities.data.map((city)=>city.city);
                    return cityRecieved;
                }
            catch(error){ 
                console.error(error);
                return [];
            }
        }
    },
        resultsList:{
            maxResults:5,
            element:(list)=>{
                list.id='autoComplete_list';
                list.classList.add('autocomplete-container');
            }
        },
        resultItem:{
            tag:'div',
            class:'autocomplete-result text-sm',
            highlight:true
        },
        events:{
            input:{
                selection:(event)=>{
                    const selection = event.detail.selection.value;
                    autocompleteJs.input.value = selection;
                }
            }
        }
    
    })
    let isImperial = false;
    let index = null;
    let menuBtn = document.querySelector('.container-dropdown>button');
    let tooltip = document.querySelector('.tooltip');
    let Templists = document.querySelectorAll('#first-list>.leading');
    let Windlists = document.querySelectorAll('#second-list>.leading');
    let Preplists = document.querySelectorAll('#third-list>.leading');
    let leadingBtn = document.querySelector('.leading.btn');
    let paragraphDate = document.querySelector('.row>.text-secondary');
    let paragrahLocation = document.querySelector('.row>.text-primary');
    let form = document.querySelector('form');
    let currentTempParagraph = document.querySelector('.container-grid .paragraph');
    let precipitationParagraph = document.querySelector('#precipitation-paragraph');
    let humidityParagraph = document.querySelector('#humidity-paragraph');
    let WindParagraph = document.querySelector('#wind-paragraph');
    let APIkey = 'rX9HGPXD5NNZOMSxBnWBkBWZMTz4zbkyCZbr2r1I';
    let feelsLikeParagraph = document.querySelector('#feels-likeparagraph');
    let days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    let btnReset = document.querySelector('.btn-retry');
    let errorContainer = document.querySelector('.container-error');
    let mainContainer = document.querySelector('.container');
    let progressContainer = document.querySelector('.searchProgress-Container');
    let allContainers = document.querySelectorAll('.day-container');
    let allTextLeads = document.querySelectorAll('.day-container .text-lead');
    let allSpanIntervals = document.querySelectorAll('.section-fluid .small');
    let btnDropdown = document.querySelector('.horizontal-container .btn-dropdown');
    let dropdownContainer = document.querySelector('.dropdown');
    let leadingDropdowns = document.querySelectorAll('.dropdown .leading');
    let changeToFahrenReit = false;
    let changeToMPH = false;
    let changeTOInches = false;
    let data = null;
    const weatherIcons = {
        0: 'images/icon-sunny.webp', 1: 'images/icon-sunny.webp', 2: 'images/icon-partly-cloudy.webp',  3: 'images/icon-overcast.webp',  45: 'images/icon-fog.webp',  48: 'images/icon-fog.webp',  51: 'images/icon-drizzle.webp',  53: 'images/icon-drizzle.webp',  55: 'images/icon-drizzle.webp',  61: 'images/icon-rain.webp',  63: 'images/icon-rain.webp',  65: 'images/icon-rain.webp', 66:'images/icon-rain.webp', 67:'images/icon-rain.webp',  71: 'images/icon-snow.webp',  73: 'images/icon-snow.webp', 75:'images/icon-snow.webp', 77:'images/icon-snow.webp',  80: 'images/icon-rain.webp', 81:'images/icon-rain.webp', 82:'images/icon-rain.webp', 85:'images/icon-snow.webp', 86:'images/icon-snow.webp', 95: 'images/icon-storm.webp'
    }
    btnReset.addEventListener(('click'),()=>{
        mainContainer.classList.remove('hidden');
        errorContainer.classList.add('hidden');
        errorContainer.setAttribute('aria-hidden', 'true'); 
        form.reset();   
    });
   async function makeRequest(coordonates)
    {
       let req  = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${coordonates[0]}&longitude=${coordonates[1]}&hourly=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min`);
        data = await req.json();
       return data;
    }
    function render()
    {
        if(!data) return;
          let myDays = data.daily.time;
            myDays.forEach((day, i)=>{
                let container = allContainers[i];
                let maximumTempParagraphs = container.querySelectorAll('.small.max');
                maximumTempParagraphs.forEach((paragraph)=>{
                    paragraph.innerHTML =`${displayTemp(data.daily.temperature_2m_max[i])}°`;
                })
                let imgs = container.querySelectorAll('img');
                imgs.forEach((img)=>{
                    let weather_code = data.daily.weather_code[i];  
                    img.src = weatherIcons[weather_code];
                })

                let minimumTempParagraphs = container.querySelectorAll('.small:not(.max)');
                minimumTempParagraphs.forEach((paragraph)=>{
                    paragraph.innerHTML = `${displayTemp(data.daily.temperature_2m_min[i])}°`;       
                })
                })
              let temperaturePerHours = data.hourly.temperature_2m.slice(15,23);
            let weatherCodePerhours = data.hourly.weather_code.slice(15,23);
            allSpanIntervals.forEach((span,i)=>{
                span.innerHTML = `${displayTemp(temperaturePerHours[i])}°`;
                let img = span.parentElement.querySelector('img');
                img.src = weatherIcons[weatherCodePerhours[i]];
            })
            if(index!=null)
            {
                 currentTempParagraph.innerHTML = `${displayTemp(data.hourly.temperature_2m[index])}°`;
                 feelsLikeParagraph.innerHTML = `${displayTemp(data.hourly.apparent_temperature[index])}°`;
                 WindParagraph.innerHTML = `${displayWindSpeed(data.hourly.wind_speed_10m[index])}`;
                 precipitationParagraph.innerHTML = `${displayPrecipitation(data.hourly.precipitation[index])}`;

            }
                
    }
    form.addEventListener(('submit'),async(e)=>{
        e.preventDefault();        
        let list = document.querySelector('#autoComplete_list');
        list.style.display = 'none';
        let city = document.querySelector('.form-control').value;
        let coordonates = await convertCity (city);
        if(!coordonates ) return;
        progressContainer.classList.remove('hidden');
        progressContainer.setAttribute('aria-hidden', 'false');
      try{  await makeRequest(coordonates);
            const now = new Date();            
            const nowHours = now.getUTCHours();
            const nowDay = now.toISOString().slice(0,10);
            index = data.hourly.time.findIndex(t => t.startsWith(`${nowDay}T${String(nowHours).padStart(2,'0')}`));
            progressContainer.classList.add('hidden');
            progressContainer.setAttribute('aria-hidden', 'true');
            render();
            if(index!==-1)
            {
                humidityParagraph.innerHTML = `${data.hourly.relative_humidity_2m[index]}%`;
                let weather_code = data.hourly.weather_code[index];
                let img = document.querySelector('.img-weather');
                img.src = weatherIcons[weather_code];
            }
            else{
                index = null;
            }
            render();
        }catch(Error){
                          
                errorContainer.classList.remove('hidden');
                mainContainer.classList.add('hidden');
                progressContainer.classList.add('hidden');
                errorContainer.setAttribute('aria-hidden', 'false');
                console.error(Error);
        form.reset();
        }
    })
    function displayTemp(temp)
    {
        return changeToFahrenReit? ((temp *9/5)+32).toFixed(1) : temp;
    }
    function displayWindSpeed(speed)
    {
        return changeToMPH? (speed * 0.621).toFixed(2) + ' mph' : speed + ' km' ;
    }
    function displayPrecipitation(quantity)
    {
        return changeTOInches? (quantity / 25.4).toFixed(2) + ' in' : quantity + ' mm';
    }
    let date = new Date();
    let months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    let Month = date.getMonth();
    let exactlyMonth = months[Month];
    let year = date.getFullYear();
    let day = date.getDay();
    let exactlyDay = days[day]; 
    let exactDay = date.getDate();
    allTextLeads.forEach((paragraph, index)=>{
        let currentDayIndex = (day+index)%7;
        paragraph.innerHTML = days[currentDayIndex].slice(0,3);
    })
        paragraphDate.innerHTML = `${exactlyDay}, ${exactlyMonth} ${exactDay}, ${year}`;    
        let currentDayIndex = day % 7;
        btnDropdown.innerHTML = days[currentDayIndex];
        btnDropdown.addEventListener(('click'),()=>{
           dropdownContainer.classList.toggle('hidden');
        });
      leadingDropdowns.forEach((leading)=>{
        leading.addEventListener(('click'),()=>{
            let selectedDay = leading.innerHTML;
            btnDropdown.innerHTML = selectedDay;
            let daySelected = Number( leading.dataset.day);
            showWeather(daySelected);
        })
      })         
      function showWeather(dayIndex)
      {
       let currentDayIndex = new Date().getDay();       
       let diffIndex = (dayIndex - currentDayIndex + 7) % 7;
       updateUI(diffIndex);
      }
      function updateUI(index)
      {
        let startHour = 15;
        let endHour = 22;
        let startIndex = index * 24 + startHour;
        let endIndex = index * 24 + endHour;
        let temperaturePerHours = data.hourly.temperature_2m.slice(startIndex, endIndex +1);        
        allSpanIntervals.forEach((paragraph, i)=>{
            paragraph.innerHTML =  `${displayTemp(temperaturePerHours[i])}°`;
        })
        
      }
   async function convertCity(oras)
    {        
        try{let req = await fetch(`https://api.api-ninjas.com/v1/city?name=${oras}`,{
            method:'GET',
            headers:{
                'X-Api-Key':APIkey
            }
        })
        let data = await req.json();      
        let {country} = data[0];        
        let {name} = data[0];
        const res = await fetch('https://esm.sh/i18n-iso-countries/langs/en.json');
        let dataCountry = await res.json();
        countries.registerLocale(dataCountry);
        let myCountry = countries.getName(country, 'en');
        paragrahLocation.innerHTML = `${name}, ${myCountry}`;           
        let {latitude, longitude} = data[0];
        let array = [latitude, longitude];
        return array;   
    }catch(Error)
    {
        if(Error)
        {
            let errorParagraph = document.querySelector('.errorParagraph');
            errorParagraph.classList.remove('hidden');
            errorParagraph.setAttribute('aria-hidden', 'false');
            let gridContainer = document.querySelector('.container-grid');
            gridContainer.classList.add('hidden');
            form.reset();
        }
    }
    }
    leadingBtn.addEventListener(('click'),()=>{
        isImperial = !isImperial;
        changeTOInches = isImperial;
        changeToFahrenReit = isImperial;
        changeToMPH = isImperial;
        render();
        updateGlobalToggle();
    })
    function updateGlobalToggle()
    {
        if(changeTOInches && changeToFahrenReit && changeToMPH)
        {
            leadingBtn.innerHTML = 'Switch to Metric!';
            leadingBtn.classList.add('bordered');
        }
        else if(!changeTOInches && !changeToFahrenReit && !changeToMPH){
            leadingBtn.innerHTML = 'Switch to Imperial!';
            leadingBtn.classList.remove('bordered');
        }
        else{
            leadingBtn.innerHTML = 'Mixed Units!';
            leadingBtn.classList.add('partial');
        }
    }
    menuBtn.addEventListener(('click'),()=>{
        let isHidden = tooltip.classList.toggle('hidden');
        menuBtn.setAttribute('aria-expanded', !isHidden);        
})
    togglelists(Templists, 'temp');
    togglelists(Windlists, 'wind');
    togglelists(Preplists, 'prep');

    function togglelists(Liste, type){
        Liste.forEach((lista)=>{
            lista.addEventListener(('click'),()=>{
            let currentImg = lista.querySelector('img');
                Liste.forEach((lista)=>{
                    let img = lista.querySelector('img');
                    if(img)
                    {
                        img.classList.add('hidden');
                        img.classList.remove('selected');
                    }
                })
                if(currentImg)
                {
                    currentImg.classList.remove('hidden');
                currentImg.classList.add('selected');
                }
                if(type === 'temp')
                {
                    if(currentImg.dataset.temp === 'Fahrenheit')
                    {
                        changeToFahrenReit = true;
                    }
                    else{
                        changeToFahrenReit = false;
                    }
                }
                else if(type === 'wind')
                {
                    if(currentImg.dataset.temp ==='mph')
                    {
                        changeToMPH = true
                    }
                    else{
                         changeToMPH = false;
                    }
                }
                else{
                    if(currentImg.dataset.temp === 'in')
                    {
                        changeTOInches = true;
                    }
                    else{
                        changeTOInches = false;
                    }
                }
                render();
                

            })
        })
    }
})