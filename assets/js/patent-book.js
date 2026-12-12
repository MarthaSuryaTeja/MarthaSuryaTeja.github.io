
/*--------------------------------------------------------------
# PATENT BOOK VIEWER - INFINITE LOOP
--------------------------------------------------------------*/


// SETTINGS

const AUTO_TURN_TIME = 8000;

const BOOK_WIDTH = 350;

const BOOK_HEIGHT = 550;


// VARIABLES

let pageFlip = null;

let autoPlay = true;

let autoTurnTimeout = null;

let totalPages = 0;

let isFlipping = false;

let isReturningToFirst = false;


/*--------------------------------------------------------------
# INITIALIZE PATENT BOOK
--------------------------------------------------------------*/

async function initializePatentBook() {

    const loading = document.getElementById("patentLoading");

    const bookElement = document.getElementById("patentBook");

    try {

        // Configure PDF.js

        pdfjsLib.GlobalWorkerOptions.workerSrc =
            "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";


        // Load PDF

        const pdf = await pdfjsLib.getDocument(PATENT_PDF).promise;

        totalPages = pdf.numPages;


        // Clear existing pages

        bookElement.innerHTML = "";


        // Render PDF pages

        for (let i = 1; i <= totalPages; i++) {

            const pdfPage = await pdf.getPage(i);

            const viewport = pdfPage.getViewport({
                scale: 2
            });

            const canvas = document.createElement("canvas");

            const context = canvas.getContext("2d");

            canvas.width = viewport.width;

            canvas.height = viewport.height;


            await pdfPage.render({

                canvasContext: context,

                viewport: viewport

            }).promise;


            const pageElement = document.createElement("div");

            pageElement.className = "page";


            const content = document.createElement("div");

            content.className = "page-content patent-pdf-page";


            content.appendChild(canvas);

            pageElement.appendChild(content);

            bookElement.appendChild(pageElement);

        }


        // Release PDF resources

        await pdf.destroy();


        // Create PageFlip instance

        pageFlip = new St.PageFlip(bookElement, {

            width: BOOK_WIDTH,

            height: BOOK_HEIGHT,

            size: "stretch",

            minWidth: 250,

            maxWidth: BOOK_WIDTH,

            minHeight: 350,

            maxHeight: BOOK_HEIGHT,

            drawShadow: true,

            flippingTime: 1000,

            usePortrait: false,

            startPage: 0,

            showCover: false,

            maxShadowOpacity: 0.5,

            mobileScrollSupport: false,

            swipeDistance: 30,

            autoSize: true,

            clickEventForward: true,

            disableFlipByClick: false

        });


        // Load PDF pages

        pageFlip.loadFromHTML(

            document.querySelectorAll("#patentBook .page")

        );


        // PAGE FLIP EVENT

        pageFlip.on("flip", function(event) {

            updatePageNumber(event.data);

            isFlipping = false;

            isReturningToFirst = false;

            console.log("Current page:", event.data + 1);


            if (autoPlay) {

                scheduleNextTurn();

            }

        });


        // FLIP STATE EVENT

        pageFlip.on("changeState", function(event) {

            isFlipping = event.data === "flipping";

        });


        // Hide loading screen

        loading.style.display = "none";


        updatePageNumber(0);


        // Start autoplay

        if (autoPlay) {

            scheduleNextTurn();

        }


    }

    catch (error) {

        console.error("Patent Book Error:", error);

        loading.innerHTML =

            "<p>Unable to load your PDF.<br>" +
            "Please check the PDF path and try again.</p>";

    }

}


/*--------------------------------------------------------------
# UPDATE PAGE NUMBER
--------------------------------------------------------------*/

function updatePageNumber(pageIndex) {

    const pageNumber = document.getElementById("patentPageNumber");

    if (pageNumber) {

        pageNumber.textContent =
            "Spread " + (pageIndex + 1) + " / " + totalPages;

    }

}


/*--------------------------------------------------------------
# AUTOMATIC PAGE TURNING
--------------------------------------------------------------*/

function scheduleNextTurn() {

    clearTimeout(autoTurnTimeout);

    if (!pageFlip || !autoPlay) return;


    autoTurnTimeout = setTimeout(function() {

        if (isFlipping) {

            scheduleNextTurn();

            return;

        }


        const currentPage = pageFlip.getCurrentPageIndex();

        const lastPage = pageFlip.getPageCount() - 1;


        console.log(
            "Auto turn:",
            currentPage + 1,
            "/",
            pageFlip.getPageCount()
        );


        if (currentPage >= lastPage) {

            // LAST PAGE REACHED

            console.log("Restarting book from page 1...");

            isReturningToFirst = true;

            isFlipping = true;


            // Return to first page

            pageFlip.flip(0);

        }

        else {

            // NEXT PAGE

            isFlipping = true;

            pageFlip.flipNext();

        }

    }, AUTO_TURN_TIME);

}


/*--------------------------------------------------------------
# NEXT PAGE BUTTON
--------------------------------------------------------------*/

function nextPatent() {

    if (!pageFlip || isFlipping) return;

    clearTimeout(autoTurnTimeout);


    const currentPage = pageFlip.getCurrentPageIndex();

    const lastPage = pageFlip.getPageCount() - 1;


    isFlipping = true;


    if (currentPage >= lastPage) {

        pageFlip.flip(0);

    }

    else {

        pageFlip.flipNext();

    }

}


/*--------------------------------------------------------------
# PREVIOUS PAGE BUTTON
--------------------------------------------------------------*/

function previousPatent() {

    if (!pageFlip || isFlipping) return;

    clearTimeout(autoTurnTimeout);


    const currentPage = pageFlip.getCurrentPageIndex();


    isFlipping = true;


    if (currentPage <= 0) {

        pageFlip.flip(pageFlip.getPageCount() - 1);

    }

    else {

        pageFlip.flipPrev();

    }

}


/*--------------------------------------------------------------
# PLAY / PAUSE
--------------------------------------------------------------*/

function toggleAutoPlay(button) {

    autoPlay = !autoPlay;


    if (autoPlay) {

        button.innerHTML = "&#10074;&#10074;";

        scheduleNextTurn();

    }

    else {

        button.innerHTML = "&#9654;";

        clearTimeout(autoTurnTimeout);

        autoTurnTimeout = null;

    }

}


/*--------------------------------------------------------------
# INITIALIZATION
--------------------------------------------------------------*/

document.addEventListener("DOMContentLoaded", function() {

    const nextButton =
        document.getElementById("nextPatent");

    const prevButton =
        document.getElementById("prevPatent");

    const playButton =
        document.getElementById("patentAutoPlay");


    if (!nextButton || !prevButton || !playButton) {

        console.error(
            "Patent Book: Navigation buttons not found!"
        );

        return;

    }


    // NEXT BUTTON

    nextButton.addEventListener("click", nextPatent);


    // PREVIOUS BUTTON

    prevButton.addEventListener("click", previousPatent);


    // PLAY / PAUSE BUTTON

    playButton.addEventListener("click", function() {

        toggleAutoPlay(this);

    });


    // INITIALIZE BOOK

    initializePatentBook();

});
