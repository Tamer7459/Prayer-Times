// Prayer Times App JavaScript
class PrayerTimesApp {
    constructor() {
        this.currentLanguage = 'ar'
        this.currentCity = this.getSavedCity() || 'Algiers'
        this.prayerTimes = {}
        this.countdownInterval = null
        this.timeUpdateInterval = null
        this.cityCoordinates = {
            Adrar: { lat: 27.8744, lng: -0.2936 },
            Chlef: { lat: 36.1656, lng: 1.3343 },
            Laghouat: { lat: 33.8065, lng: 2.8746 },
            OumElBouaghi: { lat: 35.8751, lng: 7.1136 },
            Batna: { lat: 35.555, lng: 6.1744 },
            Bejaia: { lat: 36.75, lng: 5.0833 },
            Biskra: { lat: 34.8526, lng: 5.733 },
            Bechar: { lat: 31.6169, lng: -2.216 },
            Blida: { lat: 36.4731, lng: 2.8298 },
            Bouira: { lat: 36.374, lng: 3.9002 },
            Tamanrasset: { lat: 22.785, lng: 5.5228 },
            Tebessa: { lat: 35.4064, lng: 8.124 },
            Tlemcen: { lat: 34.8783, lng: -1.3167 },
            Tiaret: { lat: 35.3716, lng: 1.3167 },
            TiziOuzou: { lat: 36.7139, lng: 4.0496 },
            Algiers: { lat: 36.7372, lng: 3.0865 },
            Djelfa: { lat: 34.6667, lng: 3.25 },
            Jijel: { lat: 36.82, lng: 5.7667 },
            Setif: { lat: 36.19, lng: 5.41 },
            Saida: { lat: 34.8333, lng: 0.15 },
            Skikda: { lat: 36.8667, lng: 6.9 },
            SidiBelAbbes: { lat: 35.2, lng: -0.6333 },
            Annaba: { lat: 36.9, lng: 7.75 },
            Guelma: { lat: 36.4667, lng: 7.4333 },
            Constantine: { lat: 36.365, lng: 6.6147 },
            Medea: { lat: 36.2642, lng: 2.7536 },
            Mostaganem: { lat: 35.9333, lng: 0.0833 },
            Msila: { lat: 35.7056, lng: 4.4578 },
            Mascara: { lat: 35.4, lng: 0.1333 },
            Ouargla: { lat: 31.9495, lng: 5.3269 },
            Oran: { lat: 35.697, lng: -0.6337 },
            ElBayadh: { lat: 33.6833, lng: 1.0167 },
            Illizi: { lat: 26.4999, lng: 8.4667 },
            BordjBouArreridj: { lat: 36.0833, lng: 4.7667 },
            Boumerdes: { lat: 36.7667, lng: 3.4833 },
            ElTarf: { lat: 36.7676, lng: 8.3168 },
            Tindouf: { lat: 27.6653, lng: -8.1476 },
            Tissemsilt: { lat: 35.6081, lng: 1.8083 },
            ElOued: { lat: 33.367, lng: 6.8677 },
            Khenchela: { lat: 35.4333, lng: 7.15 },
            SoukAhras: { lat: 36.2861, lng: 7.9511 },
            Tipaza: { lat: 36.589, lng: 2.4478 },
            Mila: { lat: 36.4478, lng: 6.2644 },
            AinDefla: { lat: 36.2635, lng: 1.97 },
            Naama: { lat: 33.2667, lng: -0.1833 },
            AinTemouchent: { lat: 35.2975, lng: -1.1414 },
            Ghardaia: { lat: 32.4903, lng: 3.6739 },
            Relizane: { lat: 35.7376, lng: 0.5555 },
            ElMghair: { lat: 33.9488, lng: 5.9051 },
            ElMenia: { lat: 32.0472, lng: 2.9831 },
            OuledDjellal: { lat: 34.2558, lng: 4.1903 },
            BordjBadjiMokhtar: { lat: 21.3833, lng: 0.95 },
            BeniAbbes: { lat: 31.8667, lng: -2.2167 },
            Timimoun: { lat: 29.2461, lng: 0.2664 },
            Touggourt: { lat: 33.1, lng: 6.06 },
            Djanet: { lat: 24.2928, lng: 9.4578 },
            InSalah: { lat: 27.2125, lng: 2.4706 },
            InyGuezzam: { lat: 19.1667, lng: 0.9667 }
        }

        // Build a normalized lookup map to handle variant option values (underscores, hyphens, spaces, different casings)
        this.normalizedCityLookup = {}
        Object.keys(this.cityCoordinates).forEach(key => {
            this.normalizedCityLookup[this._normalizeKey(key)] = key
        })

        this.prayerNames = {
            ar: {
                Fajr: 'الفجر',
                Sunrise: 'الشروق',
                Dhuhr: 'الظهر',
                Asr: 'العصر',
                Maghrib: 'المغرب',
                Isha: 'العشاء'
            },
            en: {
                Fajr: 'Fajr',
                Sunrise: 'Sunrise',
                Dhuhr: 'Dhuhr',
                Asr: 'Asr',
                Maghrib: 'Maghrib',
                Isha: 'Isha'
            }
        }

        this.prayerIcons = {
            Fajr: 'fas fa-moon',
            Sunrise: 'fas fa-sun',
            Dhuhr: 'fas fa-sun',
            Asr: 'fas fa-cloud-sun',
            Maghrib: 'fas fa-sun',
            Isha: 'fas fa-moon'
        }

        this.init()
    }

    init() {
        this.setupEventListeners()
        this.updateDate()
        this.updateTime()
        this.setSelectedCity()
        this.loadPrayerTimes()
        this.updateLanguage()
        this.startTimeUpdate()
        this.startCountdown()
    }

    setupEventListeners() {
        // Language toggle
        document.getElementById('langToggle').addEventListener('click', () => {
            this.toggleLanguage()
        })

        // City selection
        document.getElementById('citySelect').addEventListener('change', e => {
            this.currentCity = e.target.value
            this.saveCity(this.currentCity)
            this.loadPrayerTimes()
        })
    }

    getSavedCity() {
        return localStorage.getItem('selectedCity')
    }

    saveCity(city) {
        localStorage.setItem('selectedCity', city)
    }

    setSelectedCity() {
        const citySelect = document.getElementById('citySelect')
        // If the exact value exists, use it. Otherwise try normalized lookup (handles older option values)
        if (
            Array.from(citySelect.options).some(
                o => o.value === this.currentCity
            )
        ) {
            citySelect.value = this.currentCity
            return
        }

        const normalized = this._normalizeKey(this.currentCity)
        if (this.normalizedCityLookup[normalized]) {
            citySelect.value = this.normalizedCityLookup[normalized]
            return
        }

        // Fallback: choose first option and save
        citySelect.selectedIndex = 0
        this.currentCity = citySelect.value
        this.saveCity(this.currentCity)
    }

    // Normalize strings for stable key lookup: remove non-alphanumerics, lowercase
    _normalizeKey(str) {
        if (!str || typeof str !== 'string') return ''
        return str
            .toString()
            .normalize('NFKD')
            .replace(/\p{Diacritic}/gu, '')
            .replace(/[^0-9a-zA-Z]/g, '')
            .toLowerCase()
    }

    toggleLanguage() {
        this.currentLanguage = this.currentLanguage === 'ar' ? 'en' : 'ar'
        this.updateLanguage()
        this.updateDate()
        this.updatePrayerTimesDisplay()
        this.highlightCurrentPrayer()
    }

    updateLanguage() {
        const isArabic = this.currentLanguage === 'ar'
        document.documentElement.lang = isArabic ? 'ar' : 'en'
        document.documentElement.dir = isArabic ? 'rtl' : 'ltr'

        // Update all elements with data attributes
        document.querySelectorAll('[data-ar][data-en]').forEach(element => {
            element.textContent = element.getAttribute(
                `data-${this.currentLanguage}`
            )
        })

        // Update city select options
        const citySelect = document.getElementById('citySelect')
        Array.from(citySelect.options).forEach(option => {
            option.textContent = option.getAttribute(
                `data-${this.currentLanguage}`
            )
        })

        // Update language button text
        const langBtn = document.getElementById('langToggle')
        const langText = langBtn.querySelector('span')
        langText.textContent = langText.getAttribute(
            `data-${this.currentLanguage}`
        )
    }

    updateDate() {
        const now = new Date()
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        }

        let dateString
        try {
            if (this.currentLanguage === 'ar') {
                dateString = now.toLocaleDateString('ar-DZ', options)
            } else {
                dateString = now.toLocaleDateString('en-US', options)
            }
        } catch (error) {
            // Fallback to English if Arabic fails
            dateString = now.toLocaleDateString('en-US', options)
        }

        document.getElementById('currentDate').textContent = dateString
    }

    updateTime() {
        const now = new Date()

        let timeString
        try {
            timeString = now.toLocaleTimeString('en-US', {
                hour12: false,
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            })
        } catch (error) {
            // Fallback to English if Arabic fails
            timeString = now.toLocaleTimeString('en-US', {
                hour12: false,
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            })
        }

        document.getElementById('currentTime').textContent = timeString
    }

    startTimeUpdate() {
        this.timeUpdateInterval = setInterval(() => {
            this.updateTime()
            this.updateCountdown()
        }, 1000)
    }

    async loadPrayerTimes() {
        this.showLoading(true)

        try {
            let coords = this.cityCoordinates[this.currentCity]
            console.log(
                '[PrayerTimes] Loading for',
                this.currentCity,
                'coords=',
                coords
            )

            // If coords are missing, try resolving using the normalized lookup
            if (!coords) {
                try {
                    const normalized = this._normalizeKey(this.currentCity)
                    if (
                        this.normalizedCityLookup &&
                        this.normalizedCityLookup[normalized]
                    ) {
                        const resolvedKey =
                            this.normalizedCityLookup[normalized]
                        coords = this.cityCoordinates[resolvedKey]
                        console.log(
                            '[PrayerTimes] Resolved city via normalized lookup:',
                            this.currentCity,
                            '->',
                            resolvedKey,
                            'coords=',
                            coords
                        )
                        // update currentCity and the select to the resolved key
                        this.currentCity = resolvedKey
                        this.saveCity(this.currentCity)
                        const citySelect = document.getElementById('citySelect')
                        if (citySelect) citySelect.value = resolvedKey
                    }
                } catch (e) {
                    console.warn('[PrayerTimes] normalization lookup failed', e)
                }
            }

            if (
                !coords ||
                typeof coords.lat !== 'number' ||
                typeof coords.lng !== 'number'
            ) {
                const prayerGrid = document.getElementById('prayerGrid')
                prayerGrid.innerHTML = `\n                    <div class="error-message" style="grid-column: 1 / -1; text-align: center; color: white; padding: 20px;">\n                        <h3>${
                    this.currentLanguage === 'ar'
                        ? 'خطأ: إحداثيات مفقودة'
                        : 'Error: Missing coordinates'
                }</h3>\n                        <p>${
                    this.currentLanguage === 'ar'
                        ? 'لا توجد إحداثيات مسجلة لهذه الولاية:'
                        : 'No coordinates recorded for this wilaya:'
                } ${
                    this.currentCity
                }</p>\n                    </div>\n                `
                console.error(
                    '[PrayerTimes] Missing coordinates for',
                    this.currentCity
                )
                this.showLoading(false)
                return
            }
            const today = new Date()
            const dateString = `${today.getDate()}-${
                today.getMonth() + 1
            }-${today.getFullYear()}`

            const response = await axios.get(
                `https://api.aladhan.com/v1/timings/${dateString}`,
                {
                    params: {
                        latitude: coords.lat,
                        longitude: coords.lng,
                        method: 2
                    }
                }
            )

            this.prayerTimes = response.data.data.timings
            this.updatePrayerTimesDisplay()
            this.highlightCurrentPrayer()
            this.updateCountdown()
        } catch (error) {
            console.error(
                'Error loading prayer times for',
                this.currentCity,
                error
            )
            const prayerGrid = document.getElementById('prayerGrid')
            prayerGrid.innerHTML = `\n                <div class="error-message" style="grid-column: 1 / -1; text-align: center; color: white; padding: 20px;">\n                    <h3>${
                this.currentLanguage === 'ar'
                    ? 'خطأ في تحميل المواقيت'
                    : 'Error loading prayer times'
            }</h3>\n                    <p>${
                this.currentLanguage === 'ar' ? 'السبب:' : 'Reason:'
            } ${
                error && error.message ? error.message : error
            }</p>\n                </div>\n            `
            this.showError()
        } finally {
            this.showLoading(false)
        }
    }

    updatePrayerTimesDisplay() {
        const prayerGrid = document.getElementById('prayerGrid')
        prayerGrid.innerHTML = ''

        const prayerOrder = [
            'Fajr',
            'Sunrise',
            'Dhuhr',
            'Asr',
            'Maghrib',
            'Isha'
        ]

        prayerOrder.forEach(prayer => {
            if (this.prayerTimes[prayer]) {
                const prayerCard = this.createPrayerCard(prayer)
                prayerGrid.appendChild(prayerCard)
            }
        })
    }

    createPrayerCard(prayer) {
        const card = document.createElement('div')
        card.className = 'prayer-card'
        card.setAttribute('data-prayer', prayer)

        const icon = document.createElement('i')
        icon.className = this.prayerIcons[prayer]
        icon.classList.add('prayer-icon')

        const name = document.createElement('div')
        name.className = 'prayer-name'
        name.textContent = this.prayerNames[this.currentLanguage][prayer]

        const time = document.createElement('div')
        time.className = 'prayer-time'
        time.textContent = this.prayerTimes[prayer]

        card.appendChild(icon)
        card.appendChild(name)
        card.appendChild(time)

        return card
    }

    highlightCurrentPrayer() {
        const now = new Date()
        const currentTime = now.getHours() * 60 + now.getMinutes()

        const prayerTimes = [
            { name: 'Fajr', time: this.parseTime(this.prayerTimes.Fajr) },
            { name: 'Dhuhr', time: this.parseTime(this.prayerTimes.Dhuhr) },
            { name: 'Asr', time: this.parseTime(this.prayerTimes.Asr) },
            { name: 'Maghrib', time: this.parseTime(this.prayerTimes.Maghrib) },
            { name: 'Isha', time: this.parseTime(this.prayerTimes.Isha) }
        ]

        // Find current prayer and next prayer
        let currentPrayer = null
        let nextPrayer = null

        for (let i = 0; i < prayerTimes.length; i++) {
            if (currentTime >= prayerTimes[i].time) {
                currentPrayer = prayerTimes[i].name
                nextPrayer = prayerTimes[(i + 1) % prayerTimes.length].name
            }
        }

        // If no current prayer (before Fajr), next is Fajr
        if (!currentPrayer) {
            nextPrayer = 'Fajr'
        }

        // Highlight prayers with different states
        document.querySelectorAll('.prayer-card').forEach(card => {
            card.classList.remove(
                'active',
                'before-prayer',
                'after-prayer',
                'after-prayer-30min'
            )

            // Get prayer key from data attribute or by matching prayer name
            const prayerKey =
                card.getAttribute('data-prayer') ||
                Object.keys(this.prayerNames[this.currentLanguage]).find(
                    key =>
                        this.prayerNames[this.currentLanguage][key] ===
                        card.querySelector('.prayer-name').textContent
                )

            if (prayerKey && this.prayerTimes[prayerKey]) {
                const prayerTime = this.parseTime(this.prayerTimes[prayerKey])
                const timeDiff = prayerTime - currentTime

                // If this prayer is more than 30 minutes in the past, ensure any after-prayer classes are removed
                if (timeDiff < -30) {
                    card.classList.remove('after-prayer', 'after-prayer-30min')
                }

                if (prayerKey === currentPrayer) {
                    // If within 30 minutes after prayer (timeDiff between -30 and 0): mark after-prayer & after-prayer-30min
                    if (timeDiff >= -30 && timeDiff <= 0) {
                        card.classList.add('after-prayer')
                        card.classList.add('after-prayer-30min')
                    } else if (timeDiff > 0 && timeDiff <= 0.9999) {
                        // exactly at prayer moment (within the same minute) treat as active
                        card.classList.add('active')
                    } else {
                        // prayerKey === currentPrayer but outside the -30..0 window
                        card.classList.add('active')
                    }
                } else if (timeDiff > 0 && timeDiff <= 30) {
                    // قبل الصلاة بـ 30 دقيقة
                    card.classList.add('before-prayer')
                }
            }
        })
    }

    updateCountdown() {
        if (!this.prayerTimes || Object.keys(this.prayerTimes).length === 0)
            return

        const now = new Date()
        const currentTime =
            now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60

        const prayerTimes = [
            { name: 'Fajr', time: this.parseTime(this.prayerTimes.Fajr) },
            { name: 'Dhuhr', time: this.parseTime(this.prayerTimes.Dhuhr) },
            { name: 'Asr', time: this.parseTime(this.prayerTimes.Asr) },
            { name: 'Maghrib', time: this.parseTime(this.prayerTimes.Maghrib) },
            { name: 'Isha', time: this.parseTime(this.prayerTimes.Isha) }
        ]

        let displayPrayer = null
        let timeDifference = 0
        let isAfterPrayer = false

        // Find current prayer and determine display
        let currentPrayerIndex = -1
        for (let i = 0; i < prayerTimes.length; i++) {
            if (currentTime >= prayerTimes[i].time) {
                currentPrayerIndex = i
            }
        }

        if (currentPrayerIndex >= 0) {
            const currentPrayer = prayerTimes[currentPrayerIndex]
            const timeSincePrayer = currentTime - currentPrayer.time

            // If within 30 minutes after prayer, show + time
            if (timeSincePrayer <= 30) {
                displayPrayer = currentPrayer
                timeDifference = timeSincePrayer
                isAfterPrayer = true
            } else {
                // Show next prayer with - time
                const nextIndex = (currentPrayerIndex + 1) % prayerTimes.length
                displayPrayer = prayerTimes[nextIndex]

                if (nextIndex === 0) {
                    // Next prayer is tomorrow's Fajr
                    displayPrayer = {
                        name: 'Fajr',
                        time: prayerTimes[0].time + 24 * 60
                    }
                }

                timeDifference = displayPrayer.time - currentTime
                isAfterPrayer = false
            }
        } else {
            // Before first prayer (Fajr), show Fajr with - time
            displayPrayer = prayerTimes[0]
            timeDifference = displayPrayer.time - currentTime
            isAfterPrayer = false
        }

        // Format time display
        const hours = Math.floor(Math.abs(timeDifference) / 60)
        const minutes = Math.floor(Math.abs(timeDifference) % 60)
        const seconds = Math.floor((Math.abs(timeDifference) % 1) * 60)

        const timeString = `${hours.toString().padStart(2, '0')}:${minutes
            .toString()
            .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
        const sign = isAfterPrayer ? '+' : '-'
        let countdownTime
        if (this.currentLanguage === 'ar') {
            countdownTime = `${timeString}${sign}`
        } else {
            countdownTime = `${sign}${timeString}`
        }

        const countdownTimeElement = document.getElementById('countdownTime')
        countdownTimeElement.textContent = countdownTime

        // Update prayer name display
        let prayerDisplayName =
            this.prayerNames[this.currentLanguage][displayPrayer.name]
        if (isAfterPrayer) {
            const afterText =
                this.currentLanguage === 'ar'
                    ? ' (بعد الأذان)'
                    : ' (after prayer)'
            prayerDisplayName += afterText
        } else {
            const beforeText =
                this.currentLanguage === 'ar'
                    ? ' (قبل الأذان)'
                    : ' (before prayer)'
            prayerDisplayName += beforeText
        }

        document.getElementById('nextPrayerName').textContent =
            prayerDisplayName

        // Update countdown card styling
        const countdownCard = document.querySelector('.countdown-card')
        countdownCard.classList.remove('warning', 'active', 'after-prayer')

        // Update time element styling
        countdownTimeElement.classList.remove(
            'near-prayer',
            'very-near-prayer',
            'after-prayer-time',
            'after-30min-time'
        )

        // remove after-30min class by default
        countdownCard.classList.remove('after-30min')

        if (isAfterPrayer) {
            countdownCard.classList.add('after-prayer')
            countdownTimeElement.classList.add('after-prayer-time')
            // During the first 30 minutes after a prayer, show green for the countdown
            if (timeDifference <= 30) {
                countdownCard.classList.add('after-30min')
                countdownTimeElement.classList.add('after-30min-time')
            }
        } else {
            // تغيير لون الوقت بناءً على المسافة للصلاة
            if (timeDifference <= 15) {
                // 5 دقائق أو أقل - لون أحمر مكثف
                countdownTimeElement.classList.add('very-near-prayer')
                countdownCard.classList.add('warning')
            } else if (timeDifference <= 30) {
                // 30 دقيقة أو أقل - لون أحمر
                countdownTimeElement.classList.add('near-prayer')
                countdownCard.classList.add('warning')
            }
        }

        // Ensure prayer cards update live according to current time
        // This applies classes like `after-prayer`, `active`, `before-prayer` to prayer cards
        // so that a prayer card's background will turn green for the 30 minutes after the prayer.
        try {
            this.highlightCurrentPrayer()
        } catch (e) {
            console.error('[PrayerTimes] highlightCurrentPrayer error', e)
        }
    }

    startCountdown() {
        this.countdownInterval = setInterval(() => {
            this.updateCountdown()
        }, 1000)
    }

    parseTime(timeString) {
        const [time, period] = timeString.split(' ')
        const [hours, minutes] = time.split(':').map(Number)

        let totalMinutes = hours * 60 + minutes

        if (period === 'PM' && hours !== 12) {
            totalMinutes += 12 * 60
        } else if (period === 'AM' && hours === 12) {
            totalMinutes -= 12 * 60
        }

        return totalMinutes
    }

    showLoading(show) {
        const loading = document.getElementById('loading')
        if (show) {
            loading.classList.add('show')
        } else {
            loading.classList.remove('show')
        }
    }

    showError() {
        const prayerGrid = document.getElementById('prayerGrid')
        prayerGrid.innerHTML = `
            <div class="error-message" style="grid-column: 1 / -1; text-align: center; color: white; padding: 40px;">
                <i class="fas fa-exclamation-triangle" style="font-size: 3rem; margin-bottom: 20px;"></i>
                <h3>${
                    this.currentLanguage === 'ar'
                        ? 'خطأ في تحميل المواقيت'
                        : 'Error loading prayer times'
                }</h3>
                <p>${
                    this.currentLanguage === 'ar'
                        ? 'يرجى المحاولة مرة أخرى'
                        : 'Please try again'
                }</p>
            </div>
        `
    }

    destroy() {
        if (this.timeUpdateInterval) {
            clearInterval(this.timeUpdateInterval)
        }
        if (this.countdownInterval) {
            clearInterval(this.countdownInterval)
        }
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new PrayerTimesApp()
})
