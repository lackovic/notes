# Chrome

_Table of Contents_
<!-- START doctoc generated TOC please keep comment here to allow auto update -->
<!-- DON'T EDIT THIS SECTION, INSTEAD RE-RUN doctoc TO UPDATE -->
<!-- generated with [DocToc](https://github.com/thlorenz/doctoc)* -->

- [Make a Chrome shortcut open the default profile in Windows](#make-a-chrome-shortcut-open-the-default-profile-in-windows)
- [Export/import search engines](#exportimport-search-engines)
- [Disable notifications from all sites](#disable-notifications-from-all-sites)
- [Change Google Chrome cache folder](#change-google-chrome-cache-folder)
- [Install Chrome in Ubuntu](#install-chrome-in-ubuntu)
- [Set the Material You theme](#set-the-material-you-theme)
- [Must have extensions](#must-have-extensions)
- [YouTube](#youtube)
  - [YouTube Video Playback Freezing / UI Deadlocks](#youtube-video-playback-freezing--ui-deadlocks)
  - [YouTube extensions](#youtube-extensions)
- [Other useful extensions](#other-useful-extensions)
- [Amazon.de price per item](#amazonde-price-per-item)

<!-- END doctoc generated TOC please keep comment here to allow auto update -->

## Make a Chrome shortcut open the default profile in Windows

Append `--profile-directory="Default"` to the target of the shortcut

## Export/import search engines

1. Enter [`chrome://settings/searchEngines`](chrome://settings/searchEngines) in the address bar of Chrome to

1. Run the code in the following files in your DevTools console:

   - to export to a JSON file: [`export.js`](export.js)
   - to import from a JSON file: [`import.js`](import.js)

* [Source](https://superuser.com/a/1458616/54747)

## Disable notifications from all sites

Settings > Site Settings > Notifications > Sites can ask to send notifications = OFF

## Change Google Chrome cache folder

```powershell
$Path = "Registry::HKEY_LOCAL_MACHINE\Software\Policies\Google\Chrome"
if (-not (Test-Path $Path)) { New-item -Path $Path -Force }
Set-ItemProperty -Path $Path -Name 'DiskCacheDir' -Value 'C:\Temp\Chrome'
```

This will move Chrome cache folder to `C:\Temp\Chrome` system-wide, for every user and regardless where Chrome is started from (shortcut or command line).

Default value: `%LOCALAPPDATA%\Google\Chrome\User Data\Default\Cache`

- [Source](http://www.chromium.org/administrators/policy-list-3#DiskCacheDir)

## Install Chrome in Ubuntu

```sh
wget -q -O - https://dl-ssl.google.com/linux/linux_signing_key.pub | sudo apt-key add - 
sudo sh -c 'echo "deb https://dl.google.com/linux/chrome/deb/ stable main" >> /etc/apt/sources.list.d/google.list'
sudo apt-get update
sudo apt-get install google-chrome-stable
```

## Set the Material You theme

1. three-dot menu in the top-right corner > _Help_ > _About Google Chrome_;

1. verify you have at version 116.0.5845.179/.180 or higher;

1. paste `chrome://flags` in the address bar and press Enter;

1. search for _Chrome Refresh_ 

1. enable both the following flags:
   
   ```
   chrome://flags/#chrome-refresh-2023
   chrome://flags/#chrome-webui-refresh-2023
   ```

1. click on _Relaunch_ at the bottom.

See also:

- [Chrome gets a fresh look and new features for its 15th birthday](https://blog.google/products/chrome/google-chrome-new-features-redesign-2023/)

## Must have extensions

- [I don't care about cookies](https://chrome.google.com/webstore/detail/i-dont-care-about-cookies/fihnjjcciajhdojfnbdddfaoknhalnja)

- [Don't add custom search engines](https://chrome.google.com/webstore/detail/dont-add-custom-search-en/dnodlcololidkjgbpeoleabmkocdhacc?hl=en)

- [History Blocker by Site](https://chromewebstore.google.com/detail/history-blocker-by-site/keamekimefemnbgegbfkdkmbomaahfai?pli=1) (see [this](https://superuser.com/questions/1684345/delete-translate-google-com-from-chrome-history))

- [Pop up blocker for Chrome - Poper Blocker](https://chrome.google.com/webstore/detail/pop-up-blocker-for-chrome/bkkbcggnhapdmkeljlodobbkopceiche?hl=en)

- [uBlacklist](https://chrome.google.com/webstore/detail/ublacklist/pncfbmialoiaghdehhbnbhkkgmjanfhe) in conjuction with [ublacklist-stackoverflow-translation](https://github.com/arosh/ublacklist-stackoverflow-translation)

- [Ghostery – Privacy Ad Blocker](https://chrome.google.com/webstore/detail/ghostery-%E2%80%93-privacy-ad-blo/mlomiejdfkolichcflejclcbmpeaniij)

## YouTube

### YouTube Video Playback Freezing / UI Deadlocks

Random multi-second freezes on YouTube pages may involve the graphics presentation path. Opening a new window or hitting `Win` + `Ctrl` + `Shift` + `B` can temporarily break a freeze.

#### Disable Multi-Plane Overlay (MPO)

Disabling MPO is a system-wide change. It stopped the freezes observed so far while allowing Chrome to use its default graphics backend. Run in PowerShell as administrator, then restart Windows:

```powershell
New-ItemProperty -Path 'HKLM:\SOFTWARE\Microsoft\Windows\Dwm' -Name OverlayTestMode -PropertyType DWord -Value 5 -Force
```

To undo the change, run the following command as administrator and restart Windows:

```powershell
Remove-ItemProperty -Path 'HKLM:\SOFTWARE\Microsoft\Windows\Dwm' -Name OverlayTestMode
```

See [NVIDIA's MPO instructions](https://nvidia.custhelp.com/app/answers/detail/a_id/5157/).

#### Vulkan backend

Forcing Chrome to use Vulkan previously stopped the YouTube freezes, but also caused GPU process crashes and disabled graphics acceleration on a graphics-intensive site. Use it as an alternative only if needed, and check `chrome://gpu` for problems.

1. Fully close Google Chrome.
2. Right-click your Chrome desktop shortcut and select **Properties**.
3. Locate the **Target** field, move to the very end (outside the quotation marks), add a space, and append the following flag:

   ```text
   --use-angle=vulkan
   ```

Switching between standard view, Theater Mode (`T`), and Fullscreen (`F`) may also be slower with Vulkan. Remove the flag and relaunch Chrome to return to the default backend.

### YouTube extensions

- [Return YouTube Dislike](https://chromewebstore.google.com/detail/return-youtube-dislike/gebbhagfogifgggkldgodflihgfeippi)

- [SponsorBlock](https://chromewebstore.google.com/detail/sponsorblock-for-youtube/mnjggcdmjocbbbhaepdhchncahnbgone): skips sponsorships, intros, and reminders.

- [PocketTube](https://chromewebstore.google.com/detail/pockettube-youtube-subscr/kdmnjgijlmjgmimahnillepgcgeemffb): groups subscriptions into collections.

- [Ad Auto-skipper](https://chromewebstore.google.com/detail/youtube-ad-auto-skipper/lokpenepehfdekijkebhpnpcjjpngpnd)

## Other useful extensions

- [Privacy Badger](https://chrome.google.com/webstore/detail/privacy-badger/pkehgijcmpdhfbdbbnkijodmdjhbjlgp)

- [Keepa - Amazon Price Tracker](https://chrome.google.com/webstore/detail/keepa-amazon-price-tracke/neebplgakaahbhdphmkckjjcegoiijjo?hl=en)

- [Save to Pocket](https://chrome.google.com/webstore/detail/save-to-pocket/niloccemoadcdkdjlinkgdfekeahmflj?hl=en)

- [Rememberry](https://chromewebstore.google.com/detail/rememberry-translate-and/dipiagiiohfljcicegpgffpbnjmgjcnf): translates selected text to any language.

- [Disable keyboard shortcuts](https://chromewebstore.google.com/detail/disable-keyboard-shortcut/aidbmcboeighgdnilpdljbedbbiocphj) (used to disable `Ctrl+D` to bookmark the current page, which is often pressed accidentally)

## Amazon.de price per item

[`amazon-price-per-item.user.js`](amazon-price-per-item.user.js) adds a per-piece price beside Amazon's price/unit-price line and a top-right **Cheapest / item on this page** badge.

### Installation

1. Install [Tampermonkey](https://www.tampermonkey.net/) for Chrome. The same script works with Tampermonkey in Edge and Firefox, or another compatible userscript manager.
2. In Chrome, enable **Allow User Scripts** on Tampermonkey's extension details page if available. Older Chrome versions may require **Developer mode** on `chrome://extensions`. Follow [Tampermonkey's instructions](https://www.tampermonkey.net/faq.php#Q209) if scripts do not run.
3. Open Tampermonkey's dashboard, create a new script, replace the template with the contents of [`amazon-price-per-item.user.js`](amazon-price-per-item.user.js), and save.
4. Reload an [Amazon.de search](https://www.amazon.de/s?k=ferrero+rocher).

### How it compares

- Divides the displayed EUR price by the number of individual items, not the number of boxes. For example, EUR 6.94 for 20 chocolates is EUR 0.347 per item.
- Detects explicit German/English title counts such as `20 Stück`, `48 pieces`, `8 Pralines`, `48pcs`, `3 x 20 Stück`, `20 Stück (3er Pack)` and `1 Pack of 20 Individual Chocolates`. It does not trust Amazon's `/count`, which can mean one entire box.
- Weight-only, approximate, conflicting or unsupported counts show **Item count unknown**. Use **Set count** / **Edit count** to enter the total across all packs. Counts are kept only until reload; submit an empty value to restore automatic detection. It does not guess counts from weight or images.
- Preserves Amazon's existing prices. Automatically updates when results or prices change.
- Compares unrounded prices among visible, priced results with known counts on the current page, including sponsored results. All exact ties get a badge. Unknown counts and products without a displayed price cannot compete.
- Shipping, coupons, subscription savings and other conditional discounts are excluded. Different products or piece sizes can appear in the same search: the badge compares prices, not product equivalence.
- Runs only on Amazon.de search pages, with no extra permissions, external requests or persistent storage. Amazon markup changes may require selector updates.