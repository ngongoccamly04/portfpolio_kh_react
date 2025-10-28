const animatedItems = document.querySelectorAll('.animated-item');
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        const target = entry.target;
        if (entry.isIntersecting) {
            target.classList.remove('opacity-0', 'translate-y-10');
        } else {
            target.classList.add('opacity-0', 'translate-y-10');
        }
    });
}, {
    threshold: 0.1, 
    rootMargin: '0px 0px -50px 0px' 
});
animatedItems.forEach(item => {
    observer.observe(item);
});

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        setTimeout(() => {
            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        }, 0);
    });
});

function getWeatherInfo(code, isDay) {
    let info = {
        icon: isDay ? 'fa-sun' : 'fa-moon',
        text: 'Trời quang'
    };

    if ([1, 2].includes(code)) {
        info = {
            icon: isDay ? 'fa-cloud-sun' : 'fa-cloud-moon',
            text: 'Ít mây'
        };
    } else if (code === 3) {
        info = {
            icon: 'fa-cloud',
            text: 'Trời u ám'
        };
    } else if ([45, 48].includes(code)) {
        info = {
            icon: 'fa-smog',
            text: 'Sương mù'
        };
    } else if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) {
        info = {
            icon: 'fa-cloud-showers-heavy',
            text: 'Trời mưa'
        };
    } else if ([95, 96, 99].includes(code)) {
        info = {
            icon: 'fa-cloud-bolt',
            text: 'Dông bão'
        };
    }
    
    return info;
}

async function fetchWeather() {
    const widget = document.getElementById('weather-widget');
    widget.innerHTML = `<p class="text-lg text-gray-300">Đang tải thời tiết...</p>`;

    const latitude = 10.7769;
    const longitude = 106.7009;
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`;

    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error('Không thể tải dữ liệu thời tiết.');
        }
        const data = await response.json();
        
        const weather = data.current_weather;
        const temp = weather.temperature;
        const code = weather.weathercode;
        const isDay = weather.is_day === 1;

        const { icon, text } = getWeatherInfo(code, isDay);

        widget.innerHTML = `
            <div class="flex items-center">
                <i class="fas ${icon} text-5xl mr-4 text-indigo-400"></i> 
                <div>
                    <p class="text-3xl font-bold text-white">${temp.toFixed(1)}°C</p>
                    <p class="text-lg text-gray-300 capitalize">${text}</p>
                </div>
            </div>
        `;
    } catch (error) {
        console.error(error);
        widget.innerHTML = `<p class="text-lg text-red-400">${error.message}</p>`;
    }
}

async function fetchExchangeRate() {
    const widget = document.getElementById('exchange-rate-widget');
    widget.innerHTML = `<p class="text-lg text-gray-300">Đang tải tỉ giá...</p>`;
    
    const url = 'https://api.exchangerate.host/latest?base=USD&symbols=VND';

    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error('Không thể tải dữ liệu tỉ giá.');
        }
        const data = await response.json();
        
        const rate = data.rates.VND;
        
        widget.innerHTML = `
            <p class="text-3xl font-bold text-white">${rate.toLocaleString('vi-VN')} VND</p>
            <p class="text-lg text-gray-300">1 USD</p>
            <p class="text-sm text-gray-500 mt-2">Cập nhật: ${new Date(data.date).toLocaleDateString('vi-VN')}</p>
        `;
    } catch (error)
    {
        console.error(error);
        widget.innerHTML = `<p class="text-lg text-red-400">${error.message}</p>`;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    fetchWeather();
    fetchExchangeRate();

    const refreshButton = document.getElementById('refresh-rate-btn');
    if (refreshButton) {
        refreshButton.addEventListener('click', (e) => {
            e.preventDefault();
            fetchExchangeRate();
        });
    } else {
        console.warn('Không tìm thấy nút "refresh-rate-btn".');
    }
});