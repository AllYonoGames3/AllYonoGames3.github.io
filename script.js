
console.log("script.js started");

const gameList =
    document.getElementById("game-list");

const newLaunchSection =
    document.getElementById("new-launch-section");

const newLaunchCard =
    document.getElementById("new-launch-card");

const yonoHeading =
    document.getElementById("yono-heading");

const othersExtra =
    document.getElementById("others-extra");

const bannerTrack =
    document.getElementById("banner-track");

let allGames = [];

let currentCategory = "yono";

let currentBanner = 0;


/* ============================= */
/* AUTOMATIC NUMBER DESIGN */
/* ============================= */

const numberStyle = document.createElement("style");

numberStyle.textContent = `

.game-logo-number-wrap {
    position: relative !important;
    width: 64px;
    height: 64px;
    min-width: 64px;
    flex-shrink: 0;
}

.game-logo-number-wrap .game-logo {
    width: 100%;
    height: 100%;
}

.game-number {
    position: absolute;
    top: -13px;
    left: -7px;
    min-width: 27px;
    height: 27px;
    padding: 0 5px;
    box-sizing: border-box;
    border-radius: 50%;
    background: #ff1010;
    color: white;
    font-size: 17px;
    font-weight: 900;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10;
    border: 2px solid #ff1010;
    line-height: 1;
}

`;

document.head.appendChild(numberStyle);


/* ============================= */
/* MESSAGE */
/* ============================= */

function showMessage(message) {

    if (gameList) {

        gameList.innerHTML = `
            <div class="message">
                ${message}
            </div>
        `;

    }

}


/* ============================= */
/* SUPABASE */
/* ============================= */

if (!window.supabase) {

    console.error(
        "Supabase library load nahi hui."
    );

    showMessage(
        "Supabase library load nahi hui."
    );

} else {

    const SUPABASE_URL =
        "https://srbvlfjthbkdixlwlcvz.supabase.co";

    const SUPABASE_KEY =
        "sb_publishable_-pF6ErKu9TUaxnrXodt0cg_HP9uEY9m";

    const supabaseClient =
        window.supabase.createClient(
            SUPABASE_URL,
            SUPABASE_KEY
        );


    /* ============================= */
    /* GET AUTOMATIC GAME NUMBER */
    /* ============================= */

    function getGameNumber(game) {

        const category = String(
            game.category || ""
        ).trim().toLowerCase();

        const categoryGames = allGames
            .filter(item => {

                return String(
                    item.category || ""
                ).trim().toLowerCase() === category;

            })
            .sort((a, b) => {

                const orderA =
                    Number(a.sort_order ?? 999999);

                const orderB =
                    Number(b.sort_order ?? 999999);

                if (orderA !== orderB) {
                    return orderA - orderB;
                }

                return Number(a.id) - Number(b.id);

            });

        const index = categoryGames.findIndex(item => {

            return String(item.id) === String(game.id);

        });

        return index >= 0 ? index + 1 : "";
    }


    /* ============================= */
    /* CREATE GAME CARD */
    /* ============================= */

    function createGameCard(game) {

        const gameName =
            String(game.name || "Game");

        const logo =
            String(game.logo_url || "");

        const signupBonus =
            String(game.signup_bonus || "");

        const minimumWithdrawal =
            String(game.minimum_withdrawal || "");

        const rating =
            String(game.rating ?? "");

        const size =
            String(game.size_mb || "");

        const gameNumber =
            getGameNumber(game);

        let gameLink =
            String(game.playstore_link || "").trim();

        if (!gameLink) {

            gameLink = "#";

        }

        const card =
            document.createElement("div");

        card.className = "game-card";

        card.innerHTML = `

            <div class="game-logo-number-wrap">

                <div class="game-number">
                    ${gameNumber}
                </div>

                <div class="game-logo">

                    ${
                        logo
                        ? `<img
                                src="${logo}"
                                alt="${gameName}"
                           >`
                        : "🎮"
                    }

                </div>

            </div>


            <div class="game-info">

                <div class="game-name">
                    ${gameName}
                </div>

                <div class="signup">
                    Sign Up Bonus:
                    ${signupBonus}
                </div>

                <div class="withdraw">
                    Minimum Withdrawal:
                    ${minimumWithdrawal}
                </div>

            </div>


            <div class="game-action">

                <a
                    class="download-btn"
                    href="${gameLink}"
                    target="_blank"
                    rel="noopener noreferrer"
                >

                    ${
                        gameLink === "#"
                        ? "NO LINK"
                        : "DOWNLOAD"
                    }

                </a>


                <div class="game-meta">

                    <span>

                        <span class="star">
                            ★
                        </span>

                        ${rating}

                    </span>

                    <span class="separator">
                        |
                    </span>

                    <span>
                        ${size}
                    </span>

                </div>

            </div>

        `;

        return card;

    }


    /* ============================= */
    /* NEW LAUNCH */
    /* ============================= */

    function showNewLaunch() {

        if (
            !newLaunchSection ||
            !newLaunchCard
        ) {

            return;

        }

        const newLaunchGame =
            allGames.find(game => {

                return game.is_new_launch === true;

            });

        newLaunchCard.innerHTML = "";

        if (!newLaunchGame) {

            newLaunchSection.style.display = "none";

            return;

        }

        newLaunchSection.style.display = "block";

        const card =
            createGameCard(newLaunchGame);

        newLaunchCard.appendChild(card);

    }


    /* ============================= */
    /* LOAD GAMES */
    /* ============================= */

    async function loadGames() {

        showMessage("Loading games...");

        const {
            data,
            error
        } = await supabaseClient

            .from("Games")

            .select("*")

            .eq(
                "is_visible",
                true
            )

            .order(
                "sort_order",
                {
                    ascending: true
                }
            )

            .order(
                "id",
                {
                    ascending: true
                }
            );


        if (error) {

            console.error(
                "Supabase Error:",
                error
            );

            showMessage(
                "Games load nahi ho rahe."
            );

            return;

        }

        allGames = data || [];

        showNewLaunch();

        showGames(currentCategory);

    }


    /* ============================= */
    /* SHOW GAMES */
    /* ============================= */

    function showGames(category) {

        currentCategory = category;

        const yonoButton =
            document.getElementById("yono-btn");

        const othersButton =
            document.getElementById("others-btn");


        /* BUTTON ACTIVE */

        if (
            yonoButton &&
            othersButton
        ) {

            yonoButton.classList.remove("active");

            othersButton.classList.remove("active");

            if (category === "yono") {

                yonoButton.classList.add("active");

            }

            if (category === "others") {

                othersButton.classList.add("active");

            }

        }


        /* OTHERS SPECIAL AREA */

        if (othersExtra) {

            othersExtra.style.display =
                category === "others"
                ? "block"
                : "none";

        }


        /* YONO HEADING */

        if (yonoHeading) {

            yonoHeading.style.display =
                category === "yono"
                ? "block"
                : "none";

        }


        /* FILTER CATEGORY */

        const games =
            allGames.filter(game => {

                const gameCategory =
                    String(game.category || "")
                    .trim()
                    .toLowerCase();

                return gameCategory === category;

            });


        if (games.length === 0) {

            showMessage(
                "Is category me abhi koi game nahi hai."
            );

            return;

        }


        gameList.innerHTML = "";


        games.forEach(game => {

            const card =
                createGameCard(game);

            gameList.appendChild(card);

        });

    }


    /* ============================= */
    /* YONO BUTTON */
    /* ============================= */

    const yonoButton =
        document.getElementById("yono-btn");

    if (yonoButton) {

        yonoButton.addEventListener(
            "click",
            () => {

                showGames("yono");

            }
        );

    }


    /* ============================= */
    /* OTHERS BUTTON */
    /* ============================= */

    const othersButton =
        document.getElementById("others-btn");

    if (othersButton) {

        othersButton.addEventListener(
            "click",
            () => {

                showGames("others");

            }
        );

    }


    /* ============================= */
    /* SEARCH */
    /* ============================= */

    const searchInput =
        document.getElementById("search");

    if (searchInput) {

        searchInput.addEventListener(
            "input",
            () => {

                const searchText =
                    searchInput.value
                    .trim()
                    .toLowerCase();


                const games =
                    allGames.filter(game => {

                        const category =
                            String(game.category || "")
                            .trim()
                            .toLowerCase();

                        const name =
                            String(game.name || "")
                            .toLowerCase();

                        return (
                            category === currentCategory &&
                            name.includes(searchText)
                        );

                    });


                if (games.length === 0) {

                    showMessage("Game nahi mila.");

                    return;

                }


                gameList.innerHTML = "";

                games.forEach(game => {

                    const card =
                        createGameCard(game);

                    gameList.appendChild(card);

                });

            }
        );

    }


    /* ============================= */
    /* AUTO PHOTO SLIDER */
    /* ============================= */

    function nextBanner() {

        if (!bannerTrack) {

            return;

        }

        if (currentCategory !== "others") {

            return;

        }

        const slides =
            bannerTrack.querySelectorAll(
                ".banner-slide"
            );

        if (slides.length <= 1) {

            return;

        }

        currentBanner++;

        if (currentBanner >= slides.length) {

            currentBanner = 0;

        }

        bannerTrack.style.transform =
            "translateX(-" +
            (currentBanner * 100) +
            "%)";

    }


    setInterval(
        nextBanner,
        4000
    );


    /* ============================= */
    /* INITIAL LOAD */
    /* ============================= */

    loadGames();

}


/* ============================= */
/* 3 DOT MENU */
/* ============================= */

const menuBtn =
    document.getElementById("menu-btn");

const menuBox =
    document.getElementById("menu-box");

if (menuBtn && menuBox) {

    menuBtn.addEventListener(
        "click",
        () => {

            menuBox.classList.toggle("show");

        }
    );

                                   }
        
