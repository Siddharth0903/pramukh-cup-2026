/* ==========================================================================
   PRAMUKH CUP 2026 - ALL EDITABLE CONTENT LIVES IN THIS FILE
   --------------------------------------------------------------------------
   Teams, squads, the match schedule, the standings and the sponsors are all
   here. The pages read this file; nothing else needs to change when the
   content changes.

   Keep the punctuation exactly as it is (quotes, commas, brackets). If the
   site shows "The tournament data could not be loaded", a comma or a quote
   is missing somewhere in this file.

   Source of the teams, captains and schedule: "Pramukh Cup Toronto Cricket
   Tournament 2026 - Format & Schedule" (the organisers' PDF).
   ========================================================================== */

window.CUP_DATA = {
  tournament: {
    title: "Pramukh Cup 2026",
    subtitle: "Toronto Cricket Tournament",
    motto: "Samp, Suhradbhav, Ekta",
    // The tournament's page on CricHeroes, where every match is scored.
    // The big card on the Schedule page's Past and Live tabs opens its past
    // or live matches. Leave "" to hide that card.
    cricheroes: "https://cricheroes.com/tournament/2321093/Pramukh-Cup-2026--Outdoor-Cricket-Tournament",
    // CricHeroes' embed pages, shown inside the site and kept up to date by
    // CricHeroes itself. They appear when the site is on its own web address
    // (Netlify, GitHub Pages and so on). Claude's artifact preview blocks
    // frames from other sites, so there the site shows a link and its own
    // data instead. Leave one "" to use the site's own data for that part.
    //   past, live - CricHeroes' match list for the tournament (Schedule
    //                page, Past and Live tabs). Another 2026 tournament
    //                site uses this kind of address.
    //   standings  - CricHeroes' points table (Standings page). NOT
    //                CONFIRMED: if the frame shows an error on the real web
    //                address, set this to "" or ask CricHeroes for the right
    //                embed address.
    // Do not use cricheroes.com/tournament-embed/... addresses: CricHeroes
    // now refuses to show those inside other sites.
    cricheroesEmbed: {
      past: "https://iframe.cricheroes.com/tournament/2321093/Pramukh-Cup-2026--Outdoor-Cricket-Tournament/matches",
      live: "https://iframe.cricheroes.com/tournament/2321093/Pramukh-Cup-2026--Outdoor-Cricket-Tournament/matches",
      standings: "https://iframe.cricheroes.com/tournament/2321093/Pramukh-Cup-2026--Outdoor-Cricket-Tournament/point-table",
    },
    date: "Saturday, December 26",
    hours: "8 AM to 11 PM",
    venue: "Earnscliff Recreation Centre",
    address: "44 Eastbourne Drive, Brampton",
    venueNote: "Outdoor cricket, played inside the dome",
    format: [
      "2 groups of 5 teams",
      "2 games per team",
      "10 overs per side",
      "11 players per team",
      "The 2 group winners meet in the final",
    ],
    // Used by the Standings page to work the points tables out from the
    // results: overs per side (a side that is all out counts all of them in
    // the net run rate) and points for a win and for a tie or no result.
    oversPerSide: 10,
    pointsForWin: 2,
    pointsForTie: 1,
    note: "Be ready well prior to your game. Practice nets are available for limited use. Games may start early if previous matches finish ahead of schedule.",
  },

  /* ------------------------------------------------------------------------
     TEAMS
     The address of a team's page is its position in this list: the first
     team is #team-1, the second #team-2, and so on.

     zone         - the area the team comes from, shown in small letters
                    under the team name.
     group        - "A" or "B".
     captainName  - always shown as the first player of the squad.
     jerseyColor  - colour of the team's banner, badge and avatar jerseys.
     wallpaper    - banner image for the team (3:1, about 1500 x 500), for
                    example "img/teams/pragji-veers.jpg". Leave "" to show
                    the team name in the cinematic title lettering.
     profileImage - the captain's headshot, square, in img/captains/. It
                    takes the place of the team's lettered circle in the
                    schedule and the standings. Leave "" for the lettered
                    circle. Give the captain's entry in players the same
                    photo (see below) so their player card matches.
     cartoonAvatars - leave out. Every team's players get the same set of
                    cartoon cricketer avatars, each in the team's
                    jerseyColor. Add cartoonAvatars: false to a team to show
                    plain placeholders instead.
     players      - the squad, captain first. Each player is a name in
                    quotes. To add a photo, write the player as
                    { name: "Full Name", photo: "img/players/full-name.jpg" }
                    The captain's entry must be spelt exactly like
                    captainName, or the captain is shown twice.
                    Squads are from the organisers' player sign-up sheet
                    ("Pramukh Cup 2026- Players", Dec 2026). Names are as
                    signed up, with capital letters tidied; a few players
                    gave a first name only.
     ------------------------------------------------------------------------ */
  teams: [
    /* ----- Group A ----- */
    {
      teamName: "Pragji Veers", zone: "Brampton East 1", group: "A",
      captainName: "Rajiv Tarsarya", jerseyColor: "#0b3a75", wallpaper: "", profileImage: "img/captains/pragji-veers.jpg",
      players: [{ name: "Rajiv Tarsarya", photo: "img/captains/pragji-veers.jpg" }, "Akshar Patel", "Ricky Patel", "Vivek Patel",
                "Vipul Patel", "Vansh Patel", "Harit Patel", "Mit J Patel",
                "Siddharth Patel", "Jigs Patel", "Kalpesh Narola", "Moksh Beldar",
                "Jay Beldar", "Raj Patel"],
    },
    {
      teamName: "Tapo Murti Central", zone: "Brampton Central", group: "A",
      captainName: "Utkarsh Patel", jerseyColor: "#a3192f", wallpaper: "", profileImage: "",
      players: ["Utkarsh Patel", "Pankaj Modha", "Jainish Patel", "Nishant Patel",
                "Chirag Patel", "Umesh Darji", "Dilip Nandha", "Sandip Patel",
                "Kashyap Brahmbhatt", "Vivek Thakkar", "Rakesh Vyas", "Saurabh Patel"],
    },
    {
      teamName: "Keshav Warriors", zone: "Scarborough", group: "A",
      captainName: "Akshesh Patel", jerseyColor: "#1e6b3f", wallpaper: "", profileImage: "img/captains/keshav-warriors.jpg",
      players: [{ name: "Akshesh Patel", photo: "img/captains/keshav-warriors.jpg" }, "Kirtan", "Sujal Patel", "Harshid Patel",
                "Hardik Patel", "Bhavin Paladiya", "Kirtan Barot", "Tushar Rana",
                "Parthrajsinh Mahida", "Anuj", "Harsh Patel", "Om Trivedi"],
    },
    {
      teamName: "Sarvasva", zone: "Miss / NY / Vaughan", group: "A",
      captainName: "Harshil Bhatt", jerseyColor: "#5a2d8c", wallpaper: "", profileImage: "img/captains/sarvasva.jpg",
      players: [{ name: "Harshil Bhatt", photo: "img/captains/sarvasva.jpg" }, "Vraj Patel", "Kishan Thakkar", "Yogesh Patel",
                "Bhavesh Patel", "Bhavik Patel", "Kishan Desai", "Bankim Modi",
                "Dweep Dave", "Ankit Lakhani", "Dhruv Chetan Soni"],
    },
    {
      teamName: "Keshav Kings", zone: "Etobicoke 2", group: "A",
      captainName: "Tarang Patel", jerseyColor: "#8f6200", wallpaper: "", profileImage: "img/captains/keshav-kings.jpg",
      players: [{ name: "Tarang Patel", photo: "img/captains/keshav-kings.jpg" }, "Jaimin Gor", "Yash Brahmbhatt", "Smit Patel",
                "Sagar Patel", "Purvesh Patel", "Chintan Patel", "Jayesh Makwana",
                "Tirth Patel", "Krrish Patel", "Dhyeykumar Patel", "Biren Patel",
                "Rahil Kanani"],
    },

    /* ----- Group B ----- */
    {
      teamName: "BE Sevaks", zone: "Brampton East 2", group: "B",
      captainName: "Pradeep Moradiya", jerseyColor: "#b8461b", wallpaper: "", profileImage: "img/captains/be-sevaks.jpg",
      players: [{ name: "Pradeep Moradiya", photo: "img/captains/be-sevaks.jpg" }, "Vijay Patel", "Sharad", "Ritesh Dalwadi",
                "Yogesh Patel", "Prakash Patel", "Mayur Patel", "Gautam Amin",
                "Rakesh Soni", "Hitesh Brahmbhatt", "Jay Vijay Patel", "Dev",
                "Vishal"],
    },
    {
      teamName: "Samp Spartans", zone: "Brampton West", group: "B",
      captainName: "Het Surani", jerseyColor: "#0f6e7e", wallpaper: "", profileImage: "img/captains/samp-spartans.jpg",
      players: [{ name: "Het Surani", photo: "img/captains/samp-spartans.jpg" }, "Rohan Patel", "Darshnik Patel", "Niraj Patel",
                "Paras Patel", "Nehanshu Nai", "Piyush Patel", "Amrish Kotecha",
                "Chirag", "Gyan", "Kaushal", "Ravin Inamdar",
                "Ruddresh Patel"],
    },
    {
      teamName: "Mahant Mavericks", zone: "Hamilton / KWC", group: "B",
      captainName: "Vrajesh Tailor", jerseyColor: "#343f4f", wallpaper: "", profileImage: "img/captains/mahant-mavericks.jpg",
      players: [{ name: "Vrajesh Tailor", photo: "img/captains/mahant-mavericks.jpg" }, "Parth Patel", "Jayesh Sabaliya", "Yash Patel",
                "Dhrumilkumar Patel", "Jackie Desai", "Rajdeep Zala", "Aditya Limbachiya",
                "Bhavin Surti", "Vaibhav Surti", "Rudra Patel", "Trushar Bhavsar"],
    },
    {
      teamName: "Pramukh Warriors", zone: "Etobicoke 1", group: "B",
      captainName: "Ritesh Patel", jerseyColor: "#7d1748", wallpaper: "", profileImage: "img/captains/pramukh-warriors.jpg",
      players: [{ name: "Ritesh Patel", photo: "img/captains/pramukh-warriors.jpg" }, "Yash Patel", "Gunjan", "Patel Harsh",
                "Sanket", "Harsh Patel", "Siddharth Patel", "Devdatt Gadhvi",
                "Pankaj Patel", "Vinit Usdad", "Jalat Patel", "Jenish Vekariya"],
    },
    {
      teamName: "Sahajanandi Team", zone: "Etobicoke 3", group: "B",
      captainName: "Hari Lakhani", jerseyColor: "#2251b8", wallpaper: "", profileImage: "img/captains/sahajanandi-team.jpg",
      players: [{ name: "Hari Lakhani", photo: "img/captains/sahajanandi-team.jpg" }, "Jay Parekh", "Yogesh Jodhani", "Divyesh Parekh",
                "Bakul Parekh", "Kunal Dhakan", "Chetan Soni", "Manav Parekh",
                "Ved", "Yash Khandla", "Parth Patel", "Keval Patel",
                "Ruchir"],
    },
  ],

  /* ------------------------------------------------------------------------
     SCHEDULE - the whole day, in playing order, grouped by matchDate.
     The Schedule page has three tabs, Past, Live and Upcoming, and each
     entry sits under the tab its "status" names.

     A match:  { series, group, team1, team2, matchDate, matchTime, location,
                 status, score1, score2, result, cricheroes }
               team1 / team2 must match a teamName above exactly. The final
               uses "Group A winner" and "Group B winner" until it is known;
               change those to the two team names once the groups finish.
     An event (no teams, not clickable):
               { type: "event", title, detail, matchDate, matchTime, status }
     Write "TBA" for anything not decided yet.

     status      - "Upcoming" (the default), "Live" while it is being played,
                   "Past" once it is over.
     score1      - team1's score, e.g. "92/4 (10)". Shown on Live and Past.
     score2      - team2's score, the same way.
     result      - e.g. "Pragji Veers won by 12 runs". Shown on Past (and Live).
     cricheroes  - the match's FULL cricheroes.com address, for example
                   "https://cricheroes.com/scorecard/...". On the Past tab
                   the card's "Scorecard" button opens it; on Live, "Live
                   score". Leave "" if none: the button then opens the
                   tournament's past or live matches on CricHeroes instead.
                   Do NOT paste the short chshare.link link that the app's
                   Share button gives: on a phone it opens the CricHeroes
                   app, or the Play Store / App Store when the app is not
                   installed, instead of the scorecard. To get the full
                   address, open the share link on a computer and copy it
                   from the address bar, or give the share link to Claude.

     ON THE DAY, use the organisers' admin page (a separate, private link:
     see README.md) instead of editing this file: it moves matches between
     Upcoming, Live and Past and saves scores, results, links and the
     final's two teams for everyone within seconds. What it saves overrides
     the values here; its Reset button goes back to them. Editing this file
     is still fine before or after the day, and is what a visitor sees when
     they are not signed in to claude.ai (see js/live.js and the README).

     After each match: set status to "Past", fill in the two scores and the
     result, and paste the CricHeroes link. The standings update themselves
     from these. Write scores as runs/wickets (overs), e.g. "98/4 (10)" or
     "72/3 (8.2)"; a side bowled out is "64/10 (9.1)" or "64 all out (9.1)".
     Start the result with the winning team's name, e.g. "Pragji Veers won
     by 12 runs"; write "Match tied" or "No result" when that happens.
     ------------------------------------------------------------------------ */
  schedule: [
    { type: "event", title: "Opening ceremony", detail: "", matchDate: "Saturday, December 26", matchTime: "7:45 AM", status: "Upcoming" },
    { series: "Match 1",  group: "A", team1: "Pragji Veers",       team2: "Tapo Murti Central", matchDate: "Saturday, December 26", matchTime: "8:00 AM",  location: "Earnscliff Recreation Centre", status: "Upcoming", score1: "", score2: "", result: "", cricheroes: "" },
    { series: "Match 2",  group: "B", team1: "Samp Spartans",      team2: "Pramukh Warriors",   matchDate: "Saturday, December 26", matchTime: "9:15 AM",  location: "Earnscliff Recreation Centre", status: "Upcoming", score1: "", score2: "", result: "", cricheroes: "" },
    { series: "Match 3",  group: "B", team1: "Mahant Mavericks",   team2: "BE Sevaks",          matchDate: "Saturday, December 26", matchTime: "10:30 AM", location: "Earnscliff Recreation Centre", status: "Upcoming", score1: "", score2: "", result: "", cricheroes: "" },
    { series: "Match 4",  group: "A", team1: "Keshav Warriors",    team2: "Pragji Veers",       matchDate: "Saturday, December 26", matchTime: "11:45 AM", location: "Earnscliff Recreation Centre", status: "Upcoming", score1: "", score2: "", result: "", cricheroes: "" },
    { series: "Match 5",  group: "A", team1: "Tapo Murti Central", team2: "Sarvasva",           matchDate: "Saturday, December 26", matchTime: "1:00 PM",  location: "Earnscliff Recreation Centre", status: "Upcoming", score1: "", score2: "", result: "", cricheroes: "" },
    { series: "Match 6",  group: "B", team1: "BE Sevaks",          team2: "Samp Spartans",      matchDate: "Saturday, December 26", matchTime: "2:15 PM",  location: "Earnscliff Recreation Centre", status: "Upcoming", score1: "", score2: "", result: "", cricheroes: "" },
    { series: "Match 7",  group: "B", team1: "Sahajanandi Team",   team2: "Mahant Mavericks",   matchDate: "Saturday, December 26", matchTime: "3:30 PM",  location: "Earnscliff Recreation Centre", status: "Upcoming", score1: "", score2: "", result: "", cricheroes: "" },
    { series: "Match 8",  group: "A", team1: "Keshav Warriors",    team2: "Keshav Kings",       matchDate: "Saturday, December 26", matchTime: "4:45 PM",  location: "Earnscliff Recreation Centre", status: "Upcoming", score1: "", score2: "", result: "", cricheroes: "" },
    { series: "Match 9",  group: "B", team1: "Pramukh Warriors",   team2: "Sahajanandi Team",   matchDate: "Saturday, December 26", matchTime: "6:00 PM",  location: "Earnscliff Recreation Centre", status: "Upcoming", score1: "", score2: "", result: "", cricheroes: "" },
    { series: "Match 10", group: "A", team1: "Sarvasva",           team2: "Keshav Kings",       matchDate: "Saturday, December 26", matchTime: "7:15 PM",  location: "Earnscliff Recreation Centre", status: "Upcoming", score1: "", score2: "", result: "", cricheroes: "" },
    { type: "event", title: "Exhibition: top performers", detail: "60 minutes", matchDate: "Saturday, December 26", matchTime: "8:30 PM", status: "Upcoming" },
    { series: "Final", group: "", team1: "Group A winner", team2: "Group B winner", matchDate: "Saturday, December 26", matchTime: "9:30 PM", location: "Earnscliff Recreation Centre", status: "Upcoming", score1: "", score2: "", result: "", cricheroes: "" },
  ],

  /* ------------------------------------------------------------------------
     CRICHEROES PREVIEW - TEMPORARY (owner's request, Dec 2026)
     Until Pramukh Cup matches are played, the Past and Live tabs show these
     sample cards so the CricHeroes buttons can be tried. Each one links to a
     real match of ANOTHER tournament on CricHeroes. The page marks them
     "Preview" and shows no scores for them.

     They switch themselves off:
       - on the "until" date (written YYYY-MM-DD), and
       - in a tab as soon as any Pramukh Cup match in it is Past or Live.
     To switch them off sooner, set on: false (or delete this block).

     link        - the tournament the big CricHeroes card opens while the
                   preview shows. Leave "" to keep the Pramukh Cup's own
                   page (tournament.cricheroes above).
     past, live  - sample cards: { series, team1, team2, cricheroes }.
                   series is the other tournament's name, shown on the card.
                   cricheroes is that match's link on CricHeroes.
     ------------------------------------------------------------------------ */
  cricheroesPreview: {
    on: true,
    until: "2026-12-26",
    link: "",
    past: [
      { series: "Vibrance Premier League 2026", team1: "Dashing Capitals", team2: "Royal Challengers",
        cricheroes: "https://cricheroes.com/scorecard/26277306/vibrance-premier-league-2026-mens/dashing-capitals-vs-royal-challengers/summary" },
      { series: "CCL 2026", team1: "Fine Legs", team2: "The Boys",
        cricheroes: "https://cricheroes.com/scorecard/25429469/ccl-2026/fine-legs-vs-the-boys/summary" },
      { series: "Augmented Premier League 2026", team1: "Meta Mavericks", team2: "Fearless Phoenix",
        cricheroes: "https://cricheroes.com/scorecard/22936700/augmented-premier-league-2026/meta-mavericks-vs-fearless-phoenix/scorecard" },
      { series: "Smart Cricket Premier League 2026", team1: "Pimpri Eagle Changers", team2: "Maharashtra Cricket King",
        cricheroes: "https://cricheroes.com/scorecard/22609811/smart-cricket-premier-league-2026/pimpri-eagle-changers-vs-maharashtra-cricket-king/scorecard" },
    ],
    live: [
      { series: "Abhanpur Junior Premier League", team1: "Bajrang Blasters", team2: "Apex Titans",
        cricheroes: "https://cricheroes.com/scorecard/26687857/abhanpur-junior-premier-league-season-01-/bajrang-blasters-vs-apex-titans/live" },
    ],
  },

  /* ------------------------------------------------------------------------
     STANDINGS - nothing to do here normally. The Standings page works each
     group's points table out from the SCHEDULE above: every group match
     marked "Past" counts, using its scores (score1, score2) for the net run
     rate and its result for the winner. So after each match, update the
     schedule only.

     Leave every number below at 0. Type numbers here only to show a table
     copied by hand from CricHeroes instead: once any team below has "match"
     above 0, the page shows these rows exactly as typed (and stops working
     the table out from the results). Set them back to 0 to undo that.
     ------------------------------------------------------------------------ */
  standings: [
    { teamName: "Pragji Veers",       match: 0, won: 0, lost: 0, pts: 0, nrr: "0.000" },
    { teamName: "Tapo Murti Central", match: 0, won: 0, lost: 0, pts: 0, nrr: "0.000" },
    { teamName: "Keshav Warriors",    match: 0, won: 0, lost: 0, pts: 0, nrr: "0.000" },
    { teamName: "Sarvasva",           match: 0, won: 0, lost: 0, pts: 0, nrr: "0.000" },
    { teamName: "Keshav Kings",       match: 0, won: 0, lost: 0, pts: 0, nrr: "0.000" },
    { teamName: "BE Sevaks",          match: 0, won: 0, lost: 0, pts: 0, nrr: "0.000" },
    { teamName: "Samp Spartans",      match: 0, won: 0, lost: 0, pts: 0, nrr: "0.000" },
    { teamName: "Mahant Mavericks",   match: 0, won: 0, lost: 0, pts: 0, nrr: "0.000" },
    { teamName: "Pramukh Warriors",   match: 0, won: 0, lost: 0, pts: 0, nrr: "0.000" },
    { teamName: "Sahajanandi Team",   match: 0, won: 0, lost: 0, pts: 0, nrr: "0.000" },
  ],

  /* ------------------------------------------------------------------------
     ORANGE CAP and PURPLE CAP - the Heroes page (More > Heroes).
     Copy them from the tournament's Leaderboard on CricHeroes after each
     match (the site cannot read CricHeroes by itself), here or on the
     admin page, whose saved lists override these. Any order: the page
     sorts them and shows the top five, the leader in a big card with their
     avatar.

     orange (most runs):     { player, team, runs, matches, balls }
     purple (most wickets):  { player, team, wickets, matches, overs, runs }

     player   - spelt as in the team's players list above, so their avatar
                shows. team - the teamName, exactly.
     matches  - optional: shown as "in 2 matches".
     balls    - optional (orange): balls faced, for the strike rate.
     overs, runs - optional (purple): overs bowled ("7.4") and runs given,
                for the economy rate.
     Example:
       orange: [ { player: "Full Name", team: "Pragji Veers", runs: 74, matches: 2, balls: 51 } ],
     ------------------------------------------------------------------------ */
  caps: {
    orange: [],
    purple: [],
  },

  /* ------------------------------------------------------------------------
     SPONSORS - one line per banner. These three are carried over from the
     OISCT 2025 site and still load from its storage.
     name is read out by screen readers; leave "" if unknown.
     ------------------------------------------------------------------------ */
  sponsors: [
    { name: "", image: "https://firebasestorage.googleapis.com/v0/b/subscription-82909-7adf7.firebasestorage.app/o/OISCT%202025%2Fassets%2Fmetacut.jpeg?alt=media&token=5e934e20-3ac0-402d-a178-3dd91de27347" },
    { name: "", image: "https://firebasestorage.googleapis.com/v0/b/subscription-82909-7adf7.firebasestorage.app/o/OISCT%202025%2Fassets%2Fhomelife.jpeg?alt=media&token=41c40bd8-38e0-448b-af6c-02f4aa5e4ca7" },
    { name: "", image: "https://firebasestorage.googleapis.com/v0/b/subscription-82909-7adf7.firebasestorage.app/o/OISCT%202025%2FTeam%20Banners%2FVisa%20Apppointments.jpg?alt=media&token=fb2fc3b9-5bd7-498c-9bb1-fdcf8fcc1081" },
  ],
};
