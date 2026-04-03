//#region Imports
import { IPrepare } from "./models/prepare.model";
import { ICard } from "./models/card.model";

//#region Variables Declaration
const prepare: IPrepare = {};
prepare.cards = [];
prepare.progress = 0;

// Audio Initialization
prepare.fullTrack = new Audio('./assets/assets/audio/fulltrack.mp3');
prepare.flipAudio = new Audio('./assets/assets/audio/flip.mp3');
prepare.goodAudio = new Audio('./assets/assets/audio/good.mp3');
prepare.failAudio = new Audio('./assets/assets/audio/fail.mp3');
prepare.gameOverAudio = new Audio('./assets/assets/audio/game-over.mp3');

prepare.fullTrack.loop = true;

const numberOfCards = 20;
const tempNumbers: string[] = [];
let cardsHtmlContent = '';


const getRandomInt = (min: number, max: number) => {
    let result: number = 0;
    let exists = true;
    min = Math.ceil(min);
    max = Math.floor(max);

    while (exists) {
        result = Math.floor(Math.random() * (max - min + 1)) + min;
        if (!tempNumbers.find(no => no === result.toString())) {
            exists = false;
            tempNumbers.push(result.toString());
        }
    }
    return result;
};

const toggleFlip = (index: number) => {
    prepare.fullTrack!.play();
    const card = prepare.cards![index];
    
    // Only flip if the card isn't already flipped and is clickable
    if (!card.flip && card.clickable) {
        flip(card, index);
        selectCard(card, index);
    }
};

// Make toggleFlip globally accessible for onclick handlers
(window as any).toggleFlip = toggleFlip;

const flip = (card: ICard, index: number) => {
    prepare.flipAudio!.play();
    if (card) {
        card.flip = card.flip === '' ? 'flip' : '';
        // Update the DOM element's class to trigger the CSS animation
        document.getElementById(`card-flip-${index}`)!.classList.value = card.flip;
    }
};

const selectCard = (card: ICard, index: number) => {
    // Handle first vs second selection
    if (!prepare.selectedCard_1) {
        prepare.selectedCard_1 = card;
        prepare.selectedIndex_1 = index;
    } else if (!prepare.selectedCard_2) {
        prepare.selectedCard_2 = card;
        prepare.selectedIndex_2 = index;
    }

    // Check for match if two cards are selected
    if (prepare.selectedCard_1 && prepare.selectedCard_2) {
        if (prepare.selectedCard_1.src === prepare.selectedCard_2.src) {
            // MATCH FOUND
            prepare.selectedCard_1.clickable = false;
            prepare.selectedCard_2.clickable = false;
            prepare.selectedCard_1 = undefined;
            prepare.selectedCard_2 = undefined;
            
            stopAudio(prepare.failAudio!);
            stopAudio(prepare.goodAudio!);
            prepare.goodAudio!.play();
            
            changeProgress();
            checkFinish();
        } else {
            // NO MATCH - Flip back after 1 second
            setTimeout(() => {
                stopAudio(prepare.failAudio!);
                stopAudio(prepare.goodAudio!);
                prepare.failAudio!.play();
                
                flip(prepare.selectedCard_1!, prepare.selectedIndex_1!);
                flip(prepare.selectedCard_2!, prepare.selectedIndex_2!);
                
                prepare.selectedCard_1 = undefined;
                prepare.selectedCard_2 = undefined;
            }, 1000);
        }
    }
};
const changeProgress = () => {
    // Calculate progress based on non-clickable cards
    const progress = prepare.cards!.filter(card => !card.clickable).length / numberOfCards * 100;
    const progressElement = document.getElementById('progress');
    
    // Update visual width and text label
    progressElement!.style.width = `${progress}%`;
    progressElement!.innerText = `${progress}%`;
}

const checkFinish = () => {
    if (prepare.cards!.filter(card => !card.clickable).length === numberOfCards) {
        /** End of Game **/
        stopAudio(prepare.fullTrack!);
        stopAudio(prepare.failAudio!);
        stopAudio(prepare.goodAudio!);
        prepare.gameOverAudio!.play();
    }
}

const stopAudio = (audio: HTMLAudioElement) => {
    if (audio && audio.played) {
        audio.pause();
        audio.currentTime = 0;
    }
}


//#region Game Logic
for (let index = 0; index < numberOfCards / 2; index++) {
    // First card of the pair
    prepare.cards!.push({
        id: getRandomInt(0, numberOfCards),
        src: `./assets/assets/images/${index}.jpg`,
        flip: '',
        clickable: true,
        index
    });
    // Second card of the pair
    prepare.cards!.push({
        id: getRandomInt(0, numberOfCards),
        src: `./assets/assets/images/${index}.jpg`,
        flip: '',
        clickable: true,
        index
    });
}
// Shuffle cards based on the random IDs generated earlier
prepare.cards!.sort((a, b) => a.id > b.id ? 1 : -1);

prepare.cards!.forEach((item, index) => {
    cardsHtmlContent += `
    <span class="col-sm-3 col-lg-2">
        <div onclick="toggleFlip(${index})" class="card-flip">
            <div id="card-flip-${index}">
                <div class="front">
                    <div class="card">
                        <img class="card-image" src="./assets/assets/back.jpg" alt="Loading...">
                        <span class="card-content">${index + 1}</span>
                    </div>
                </div>
                <div class="back">
                    <div class="card">
                        <img src="./assets/assets/images/${item.index}.jpg" alt="Image [100%x180]" 
                             style="height: 120px; width: 100%; display: block;">
                    </div>
                </div>
            </div>
        </div>
    </span>`;
});

// Inject the complete string into the 'cards' div in the DOM
document.getElementById('cards')!.innerHTML = cardsHtmlContent;