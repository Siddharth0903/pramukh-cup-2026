/* ==========================================================================
   PRAMUKH CUP 2026 - RULES TEXT
   --------------------------------------------------------------------------
   One entry per section on the Rules page. "html" is ordinary HTML.
   Three small styles are available for emphasis:
     <span class="score">2 Runs declared</span>   runs awarded
     <span class="penalty">-5 runs</span>          runs taken away
     <span class="go">FREE HIT</span>              something in the batting side's favour
   The wording is carried over unchanged from the OISCT 2025 rules.
   ========================================================================== */

window.CUP_RULES = [
  {
    title: "Code of Conduct",
    html: `
      <ol>
        <li>No player shall abuse the cricket equipment, playing area, or fixtures.</li>
        <li>No player shall use language that is obscene, offensive and/or an action which is of an obscene nature toward the umpire or the opponent. Failure to treat either the umpire or the opponent with respect will result in a penalty of <span class="penalty">-5 runs</span> (minus 5 runs) during the game.</li>
        <li>Inappropriate and deliberate physical contact towards the umpire or the opponent will result</li>
        <li>Repeat of above behavior may result in that player being taken out of the tournament in its entirety.</li>
        <li>Only captains are to come up to the umpires to report any concerns during the match.</li>
        <li>Repeated excessive appealing is not allowed.</li>
      </ol>`,
  },

  {
    title: "Match Rules",
    html: `
      <ol>
        <li>Each team can field a maximum of 8 players. In the event a team cannot field the maximum, a match can begin with a minimum of 5 players.</li>
        <li>If a team is unable to field a minimum of 5 players by 15 minutes past the scheduled start time of the match, then the team will forfeit the match.</li>
        <li>Every player must wear proper non-marking sports shoes with rubber soles. Players are not allowed to play with boots, sandals, or play with bare feet.</li>
      </ol>`,
  },

  {
    title: "Scoring Guidelines",
    html: `
      <ol>
        <li><strong>No Run declared</strong> – if the ball hits or gets stuck on the roof, batsmen cannot run. Additionally, no runs declared if the ball hits the back wall, however, batsmen can run between the wickets.</li>
        <li><span class="score">1 Run declared</span> – hitting the lower half of the sidewalls in front of the runner’s crease. This includes guard stands protecting the crowd and scoring table. Batsmen can still run between the wickets for additional runs.</li>
        <li><span class="score">1 Run declared</span> – if the ball goes behind the guard stands. Batsmen cannot run additional runs.</li>
        <li><span class="score">2 Runs declared</span> – hitting the lower half of the sidewalls behind the runner’s crease. Batsmen can still run between the wickets for additional runs.</li>
        <li><span class="score">2 Runs declared</span> – hitting anywhere on the upper half of the sidewalls (in front or behind the runner’s crease). Batsmen can still run between the wickets for additional runs.</li>
        <li><span class="score">4 Runs declared</span> – hitting the opposite wall off the floor or side walls.</li>
        <li><span class="score">6 Runs declared</span> – directly hitting the opposite wall.</li>
        <li><strong>Physical Runs</strong> – Running between the wickets is allowed in the cases of:
          <ul>
            <li>No ball</li>
            <li>Wide</li>
            <li>Leg bye</li>
            <li>Overthrows (No additional declared runs)</li>
          </ul>
        </li>
        <li><strong>Losing a wicket:</strong>
          <ul>
            <li><span class="penalty">-3</span> (minus 3) runs per wicket from the score during the group stage.</li>
            <li><span class="penalty">-5</span> (minus 5) runs per wicket from the score during the playoffs.</li>
          </ul>
        </li>
      </ol>`,
  },

  {
    title: "Bowling Rules",
    html: `
      <ol>
        <li>WIDE will be called in the case of:
          <ul>
            <li>Bowling outside of the marked creases on either side of the wicket</li>
          </ul>
        </li>
        <li>NO BALL will be called in the cases of (<span class="go">FREE HIT</span> will be awarded on all NO BALLS):
          <ul>
            <li>Overstepping</li>
            <li>Bowling a full-toss above the waist height</li>
            <li>Illegal bowling action</li>
            <li>Fielding extra players behind the bowling stumps</li>
            <li>If a bowler delivers a bouncer that passes over the batter’s <strong>shoulder</strong>, the first instance itself will be considered a <strong>no ball.</strong></li>
          </ul>
        </li>
        <li>If a team is chasing negative runs, the bowling team shall bowl a minimum of 3 overs.</li>
      </ol>`,
  },

  {
    title: "Batting Rules",
    html: `
      <ol>
        <li><strong>OUT</strong> – A batsman is out if they are bowled, caught, run out, hit wicket, or if the ball hits ANYWHERE on the roof for a total of 3 times during legal deliveries. LBW is not part of the dismissal process.</li>
        <li><strong>24 legal deliveries</strong> – Any individual batsman can play a maximum of <strong>24 legal deliveries</strong> in a game, after which they are retired and cannot come back to bat regardless of any situation.</li>
        <li>Batsmen can continue batting until they are out or have reached their 24-ball limit, after which they will have to retire.</li>
        <li>A batsman cannot retire prior to the 24-ball limit for no apparent reason. Once retired, they will not be allowed to come back into the game to bat.</li>
        <li>No batsman may bat more than once.</li>
        <li>At the end of each over, batsmen must swap ends.</li>
        <li>The last batsman is not allowed to bat alone.</li>
        <li>Do not tap the bat on the gym floor.</li>
        <li><strong>Power Over</strong> – The on-field pair of batsmen will be allowed to take a “power over” once the batting power-play is completed (i.e., between the 4th and 10th over of the batting innings).
          <ul>
            <li>The “power over” is mandatory. If it is not taken between the 4th and 9th over, then the 10th over will automatically become the “power over.”</li>
            <li>The on-field pair of batsmen MUST inform the on-field umpire of their decision to take the “power over.”</li>
            <li>Once the “power over” has been taken, the decision cannot be reversed regardless of the bowler bowling that over.</li>
            <li>The “power over” will consist of a single over with six legal deliveries. During this over, all runs scored will be <span class="go">doubled</span>.</li>
            <li>If a wicket falls during the “power over,” the batting team will <strong>lose <span class="penalty">-6 runs</span> (minus 6 runs)</strong> for the <strong>league matches</strong> and <strong><span class="penalty">-10 runs</span></strong> for the <strong>knockout matches.</strong></li>
          </ul>
        </li>
      </ol>`,
  },

  {
    title: "Fielding Rules",
    html: `
      <ol>
        <li><strong>The batting power-play</strong> is in effect during the first 3 overs of each innings.
          <ul>
            <li>Maximum of 2 fielders allowed behind the bowling wickets DURING the power-play.</li>
            <li>Maximum of 3 fielders allowed behind the bowling wickets AFTER the power-play.</li>
          </ul>
        </li>
        <li>A fielder cannot claim a catch off of the side walls, roof, basketball nets, or any other barrier.</li>
        <li>Wicket keeping is optional.</li>
        <li>Runs will be awarded only if the ball makes contact with the wall. A fielder may touch the wall with any part of their body, but if the ball does not touch the wall, no runs will be given.</li>
      </ol>`,
  },

  {
    title: "Special Rules",
    html: `
      <h3>Impact Player</h3>
      <ol>
        <li>If a team of 8 players is competing against a team of 9 players, the team with 9 players must designate one player as an <strong>impact player.</strong> They must inform the on-field umpires of their decision.</li>
        <li>The impact player will act as a substitute player for the team of 9 members. They MUST either:
          <ul>
            <li>Have the opportunity to bat</li>
            <li>Remain on the field for a minimum of five overs (not required to bowl)</li>
          </ul>
        </li>
        <li>The batting team will still be subject to 7 wickets (8 batsmen).</li>
      </ol>`,
  },
];
