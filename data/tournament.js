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
    // Linked from the Schedule and Standings pages. Leave "" to hide the links.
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
    squadNote: "Captains are from the organisers' list. Other player names are samples until the squads are announced.",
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
     profileImage - small round badge in the schedule and standings.
                    Leave "" for the lettered badge.
     cartoonAvatars - leave out. Every team's players get the same set of
                    cartoon cricketer avatars, each in the team's
                    jerseyColor. Add cartoonAvatars: false to a team to show
                    plain placeholders instead.
     players      - the squad, captain first. Each player is a name in
                    quotes. To add a photo, write the player as
                    { name: "Full Name", photo: "img/players/full-name.jpg" }
                    !! Only the captains are real. Every other name is a
                    sample name until the squads are announced. !!
     ------------------------------------------------------------------------ */
  teams: [
    /* ----- Group A ----- */
    {
      teamName: "Pragji Veers", zone: "Brampton East 1", group: "A",
      captainName: "Rajiv Tarsanya", jerseyColor: "#0b3a75", wallpaper: "", profileImage: "",
      players: ["Rajiv Tarsanya", "Aarav Patel", "Vivaan Amin", "Krish Chauhan",
                "Dhruv Panchal", "Yash Lad", "Parth Trivedi", "Neel Dave",
                "Harsh Solanki", "Kunal Brahmbhatt", "Nirav Joshi"],
    },
    {
      teamName: "Tapo Murti Central", zone: "Brampton Central", group: "A",
      captainName: "Utkarsh Patel", jerseyColor: "#a3192f", wallpaper: "", profileImage: "",
      players: ["Utkarsh Patel", "Mihir Thakkar", "Dev Kothari", "Rushi Gajjar",
                "Smit Shah", "Darshan Modi", "Hemal Soni", "Jainil Rana",
                "Kalp Purohit", "Maulik Bhatt", "Nisarg Pandya"],
    },
    {
      teamName: "Keshav Warriors", zone: "Scarborough", group: "A",
      captainName: "Akshesh Patel", jerseyColor: "#1e6b3f", wallpaper: "", profileImage: "",
      players: ["Akshesh Patel", "Ojas Prajapati", "Pranav Kansara", "Ronak Mehta",
                "Sagar Vyas", "Tirth Mistry", "Ved Bhavsar", "Hiren Desai",
                "Bhavin Parikh", "Chirag Raval", "Deep Vaghela"],
    },
    {
      teamName: "Sarvasva", zone: "Miss / NY / Vaughan", group: "A",
      captainName: "Harshil Bhatt", jerseyColor: "#5a2d8c", wallpaper: "", profileImage: "",
      players: ["Harshil Bhatt", "Hardik Patel", "Jigar Amin", "Keval Chauhan",
                "Malav Panchal", "Naitik Lad", "Om Trivedi", "Prit Dave",
                "Rahil Solanki", "Shlok Brahmbhatt", "Tanmay Joshi"],
    },
    {
      teamName: "Keshav Kings", zone: "Etobicoke 2", group: "A",
      captainName: "Tarang Patel", jerseyColor: "#8f6200", wallpaper: "", profileImage: "",
      players: ["Tarang Patel", "Urvish Thakkar", "Vraj Kothari", "Yug Gajjar",
                "Aakash Shah", "Bhargav Modi", "Dhaval Soni", "Gaurang Rana",
                "Ishan Purohit", "Jash Bhatt", "Kirtan Pandya"],
    },

    /* ----- Group B ----- */
    {
      teamName: "BE Sevaks", zone: "Brampton East 2", group: "B",
      captainName: "Pradeep Moradiya", jerseyColor: "#b8461b", wallpaper: "", profileImage: "",
      players: ["Pradeep Moradiya", "Manan Prajapati", "Nayan Kansara", "Paras Mehta",
                "Raj Vyas", "Sahil Mistry", "Tejas Bhavsar", "Utsav Desai",
                "Viraj Parikh", "Akshar Raval", "Bhavya Vaghela"],
    },
    {
      teamName: "Samp Spartans", zone: "Brampton West", group: "B",
      captainName: "Het Surani", jerseyColor: "#0f6e7e", wallpaper: "", profileImage: "",
      players: ["Het Surani", "Chintan Patel", "Devang Amin", "Hetav Chauhan",
                "Kavan Panchal", "Lakshya Lad", "Meet Trivedi", "Naman Dave",
                "Rudra Solanki", "Saumil Brahmbhatt", "Tushar Joshi"],
    },
    {
      teamName: "Mahant Mavericks", zone: "Hamilton / KWC", group: "B",
      captainName: "Vrajesh Tailor", jerseyColor: "#343f4f", wallpaper: "", profileImage: "",
      players: ["Vrajesh Tailor", "Vatsal Thakkar", "Anuj Kothari", "Brijesh Gajjar",
                "Divyesh Shah", "Jatin Modi", "Kishan Soni", "Mayur Rana",
                "Nikunj Purohit", "Pratik Bhatt", "Rohan Pandya"],
    },
    {
      teamName: "Pramukh Warriors", zone: "Etobicoke 1", group: "B",
      captainName: "Ritesh Patel", jerseyColor: "#7d1748", wallpaper: "", profileImage: "",
      players: ["Ritesh Patel", "Savan Prajapati", "Tapan Kansara", "Umang Mehta",
                "Vishal Vyas", "Yatin Mistry", "Arjun Bhavsar", "Bhumik Desai",
                "Dixit Parikh", "Jeet Raval", "Ketan Vaghela"],
    },
    {
      teamName: "Sahajanandi Team", zone: "Etobicoke 3", group: "B",
      captainName: "Hari Lakhani", jerseyColor: "#2251b8", wallpaper: "", profileImage: "",
      players: ["Hari Lakhani", "Mitul Patel", "Nilay Amin", "Pujan Chauhan",
                "Ravi Panchal", "Sneh Lad", "Tarun Trivedi", "Vipul Dave",
                "Alpesh Solanki", "Bhavesh Brahmbhatt", "Hitesh Joshi"],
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
                   "https://cricheroes.com/scorecard/...". Past matches link
                   to their scorecard, live ones to the live score. Leave ""
                   if none. Do NOT paste the short chshare.link link that the
                   app's Share button gives: on a phone it opens the
                   CricHeroes app, or the Play Store / App Store when the app
                   is not installed, instead of the scorecard. To get the full
                   address, open the share link on a computer and copy it from
                   the address bar, or give the share link to Claude.

     After each match: set status to "Past", fill in the two scores and the
     result, and paste the CricHeroes link. Then update STANDINGS below.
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
     STANDINGS - update after each match (copy the numbers from the points
     table on CricHeroes). Each group gets its own table
     (the group comes from the team above). A table sorts itself by points,
     then net run rate (nrr). While every team is on 0 matches, the page says
     the tournament has not started and marks no leader.
     While cricheroesEmbed.standings is set, the page shows CricHeroes' own
     points table instead, and these tables appear only where that frame
     cannot be shown (such as Claude's artifact preview).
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
