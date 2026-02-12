document.addEventListener("DOMContentLoaded", function() {
    
    fetch('https://wttr.in/Andorra?format=j1')
        .then(response => response.json())
        .then(data => {
            
            const actual = data.current_condition[0];
            document.getElementById('main-temp').innerText = actual.temp_C + '°C';
            document.getElementById('main-desc').innerText = actual.lang_es ? actual.lang_es[0].value : actual.weatherDesc[0].value;
            
            
            const forecastContainer = document.getElementById('forecast-container');
            forecastContainer.innerHTML = ''; 

            data.weather.forEach((dia, index) => {
                
                const fecha = new Date(dia.date);
                const opciones = { weekday: 'short', day: 'numeric' };
                const nombreDia = fecha.toLocaleDateString('es-ES', opciones);

                const col = document.createElement('div');
                col.className = 'col-4';
                col.innerHTML = `
                    <p class="small fw-bold mb-1 text-capitalize">${nombreDia}</p>
                    <i class="fas ${getIcon(dia.hourly[4].weatherDesc[0].value)} mb-2" style="color: #6c757d;"></i>
                    <p class="mb-0 small">
                        <span class="text-danger">${dia.maxtempC}°</span> 
                        <span class="text-primary">${dia.mintempC}°</span>
                    </p>
                `;
                forecastContainer.appendChild(col);
            });

            
            document.getElementById('clima-full').style.setProperty('display', 'block', 'important');
        })
        .catch(err => console.error("Error cargando clima:", err));

    
    function getIcon(desc) {
        desc = desc.toLowerCase();
        if (desc.includes('sun') || desc.includes('clear')) return 'fa-sun';
        if (desc.includes('snow') || desc.includes('ice')) return 'fa-snowflake';
        if (desc.includes('cloud')) return 'fa-cloud';
        if (desc.includes('rain')) return 'fa-cloud-showers-heavy';
        return 'fa-cloud-sun';
    }
});
