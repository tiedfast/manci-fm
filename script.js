
const stations = [
    {
        frequency: "88.1",
        name: "gatekeep",
        playlist: "gatekeep"
    },
    {
        frequency: "92.7",
        name: "on repeat lately",
        playlist: "on-repeat-lately"
    },
    {
        frequency: "96.4",
        name: "past midnight",
        playlist: "past-midnight"
    },
    {
        frequency: "99.9",
        name: "classics",
        playlist: "classics"
    },
    {
        frequency: "101.6",
        name: "rewind",
        playlist: "rewind"
    }
];

const widget = SC.Widget("player");

let currentStation = 0;
let power = false;
let volume = 50;
let ready = false;

const frequency = document.getElementById("frequency");
const stationName = document.getElementById("station-name");
const powerButton = document.getElementById("power-button");
const powerLight = document.getElementById("power-light");
const volumeSlider = document.getElementById("volume");
const volumeKnob = document.getElementById("volume-knob");
const tuningKnob = document.getElementById("tuning-knob");

function updatePower() {
    powerButton.textContent = power ? "⏻ ON" : "⏻ OFF";
    powerLight.classList.toggle("on", power);
}

function updateSong() {
    widget.getCurrentSound(function(sound) {
        if (sound) {
            document.getElementById("song-title").textContent =
                sound.title;

            document.getElementById("artist").textContent =
                sound.user ? sound.user.username : "";
        }
    });
}

function changeStation(index) {
    if (index === currentStation) return;

    currentStation = index;
    const station = stations[index];

    frequency.textContent = station.frequency + " FM";
    stationName.textContent = station.name;

    document.querySelectorAll(".station").forEach((button, i) => {
        button.classList.toggle("active", i === index);
    });

    tuningKnob.style.transform =
        `rotate(${-135 + index * 67.5}deg)`;

    ready = false;

    document.getElementById("song-title").textContent =
        "tuning in...";

    document.getElementById("artist").textContent = "";

    widget.load(
        "https://soundcloud.com/mamacitamanci/sets/" +
        station.playlist,
        {
            auto_play: false,
            callback: function() {
                ready = true;
                widget.setVolume(volume);
                updateSong();

                if (power) {
                    widget.play();
                }
            }
        }
    );
}

function changeVolume(value) {
    volume = Math.max(0, Math.min(100, value));

    volumeSlider.value = volume;

    volumeKnob.style.transform =
        `rotate(${-135 + volume * 2.7}deg)`;

    if (ready) {
        widget.setVolume(volume);
    }
}

widget.bind(SC.Widget.Events.READY, function() {
    ready = true;
    changeVolume(volume);
    updateSong();
});

widget.bind(SC.Widget.Events.PLAY, function() {
    power = true;
    updatePower();
    updateSong();
});

widget.bind(SC.Widget.Events.PAUSE, function() {
    power = false;
    updatePower();
});

widget.bind(SC.Widget.Events.ERROR, function() {
    document.getElementById("song-title").textContent =
        "this track is unavailable";
});

powerButton.addEventListener("click", function() {
    if (!ready) return;

    power = !power;

    if (power) {
        widget.play();
    } else {
        widget.pause();
    }

    updatePower();
});

document.getElementById("previous").addEventListener("click", function() {
    if (ready) widget.prev();
});

document.getElementById("next").addEventListener("click", function() {
    if (ready) widget.next();
});

volumeSlider.addEventListener("input", function() {
    changeVolume(Number(this.value));
});

document.querySelectorAll(".station").forEach(function(button) {
    button.addEventListener("click", function() {
        changeStation(Number(this.dataset.station));
    });
});

tuningKnob.addEventListener("click", function() {
    changeStation((currentStation + 1) % stations.length);
});

volumeKnob.addEventListener("click", function() {
    changeVolume(volume >= 100 ? 0 : volume + 10);
});

const themeButton = document.getElementById("theme-button");
const sunIcon = document.getElementById("sun-icon");
const moonIcon = document.getElementById("moon-icon");

function updateTheme(night) {
    document.body.classList.toggle("night", night);

    sunIcon.hidden = night;
    moonIcon.hidden = !night;

    localStorage.setItem("theme", night ? "night" : "day");
}

themeButton.addEventListener("click", function() {
    updateTheme(!document.body.classList.contains("night"));
});

updateTheme(localStorage.getItem("theme") === "night");

document.getElementById("about-button").addEventListener("click", function() {
    const about = document.getElementById("about");
    about.hidden = !about.hidden;
});

tuningKnob.style.transform = "rotate(-135deg)";
updatePower();

widget.bind(SC.Widget.Events.READY, function() {
    widget.getSounds(function(songs) {
        console.log("Total songs:", songs.length);

        songs.forEach(function(song, index) {
            console.log(index + 1, song.title);
        });
    });
});

const onAir = document.getElementById("on-air");

widget.bind(SC.Widget.Events.PLAY, function() {
    onAir.classList.add("active");
});

widget.bind(SC.Widget.Events.PAUSE, function() {
    onAir.classList.remove("active");
});

widget.bind(SC.Widget.Events.FINISH, function() {
    onAir.classList.remove("active");
});