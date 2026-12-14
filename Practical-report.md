# ABL practical report — Google Maps

## Aim and setup

Test location search, driving directions, distance and ETA, alternate routes, GPS loss and recovery, and navigation updates. The live observations below were made on 14 December 2026 using the public Google Maps website in the ChatGPT in-app browser and then in desktop Chrome. Driving route endpoints were Siddaganga Institute of Technology and Tumakuru Railway Station. Time and distance reflect the live results at execution.

## Functional tests

| ID | Procedure | Expected result | Live observation | Status |
|---|---|---|---|---|
| TC01 | Search for Siddaganga Institute of Technology and open the matching place. | Correct institute appears. | Place panel showed NH 206, Dr. Sree Sree Shivakumara Swamiji Road, Tumakuru, Karnataka 572103. | Pass |
| TC02 | Search for zzqvxx-location-98765. | A no-results message appears. | Maps reported that it could not find the input. | Pass |
| TC03 | Search for Siddaganga Insttute of Technology. | Relevant spelling correction or result appears. | Maps displayed “Showing results for” and returned the correctly spelled institute. | Pass |
| TC04 | Request driving directions to Tumakuru Railway Station. | Route, distance and ETA appear. | Primary route was 4.2 km and 9 min. | Pass |
| TC05 | Use the institute as both endpoints. | Maps handles identical endpoints with a message or zero-distance result. | Maps displayed a message that it could not calculate driving directions between the identical endpoints. | Pass |
| TC06 | Inspect the available driving routes. | Alternate routes appear when available. | Two alternate driving routes appeared. | Pass |
| TC07 | Select the route via Bhagwan Mahaveer Rd. | Selected route and its distance and ETA appear. | The selected route changed to 4.5 km and 10 min. | Pass |
| TC08 | Start navigation in the Android app and disable device location. | Live position stops updating or becomes unavailable. | Requires an Android navigation session. | Pending |
| TC09 | Restore device location while navigating. | Maps reacquires and updates the position. | Requires an Android navigation session. | Pending |
| TC10 | Safely deviate from the suggested route. | Maps recalculates directions. | Requires an Android navigation session. | Pending |
| TC11 | Submit the same search under the documented slow-network profile. | Maps handles the delay, with results or usable connectivity feedback. | Chrome returned the correct search result in all three throttled trials. | Pass |
| TC12 | Repeat search, directions and alternate-route checks on each target. | Core tasks work on each platform. | Chrome and the in-app browser passed. Edge startup was blocked and Android is pending. | Partial |

## Performance

The table records three desktop Chrome trials per measured scenario. Throttled search used the profile documented in README.md. Timing started at URL submission and stopped when the relevant visible result was detected. Route and alternate timings share the same start for each paired trial. The elapsed times include browser automation overhead. Average = sum of all three trials divided by three.

| Scenario | Trial 1 (s) | Trial 2 (s) | Trial 3 (s) | Average (s) |
|---|---:|---:|---:|---:|
| Search response | 1.254 | 1.303 | 0.846 | 1.134 |
| Route calculation | 1.265 | 0.852 | 0.866 | 0.994 |
| Alternate route loading | 1.274 | 0.987 | 1.004 | 1.088 |
| Navigation update after deviation | — | — | — | — |
| GPS recovery after restoring location | — | — | — | — |
| Search under slow network | 14.476 | 15.027 | 15.297 | 14.934 |

## Compatibility

| Platform | Search | Directions, distance and ETA | Alternate route selection |
|---|---|---|---|
| ChatGPT in-app desktop browser | Pass | Pass | Pass |
| Chrome desktop | Pass | Pass | Pass |
| Edge desktop | Blocked at launch | Blocked at launch | Blocked at launch |
| Android Google Maps app | Pending | Pending | Pending |

## Android execution

Record the phone model, Android and Maps versions, connection type, and date. Use a passenger to operate the phone and record evidence during travel, or use an approved location simulator. Run the core compatibility tasks using the same endpoints. For TC08–TC09, turn device location off during active navigation, record what Maps displays, then restore it. Time from restoration to the first refreshed position. For TC10, time from the planned deviation to revised instructions. Reset to a working navigation baseline between trials and record three numeric timings before calculating averages.

## Conclusion

Chrome passed all eight automated functional cases and its TC12 browser checks. Four performance scenarios have three recorded trials each. Edge closed during Playwright startup in both visible and headless modes. TC08–TC10 and the two mobile timing scenarios require an Android navigation session.
