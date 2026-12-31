# Changelog

## [0.13.2](https://github.com/rixlhq/rixl-ui/compare/@rixl/ui-v0.13.1...@rixl/ui-v0.13.2) (2026-12-31)


### Bug Fixes

* **tabs:** keep outgoing panels out of the layout ([48c7745](https://github.com/rixlhq/rixl-ui/commit/48c77454b8cb20218cec1d320bfa461cd2188490))

## [0.13.1](https://github.com/rixlhq/rixl-ui/compare/@rixl/ui-v0.13.0...@rixl/ui-v0.13.1) (2026-12-31)


### Bug Fixes

* **dialog:** show a close button by default on full-screen phones ([32d451b](https://github.com/rixlhq/rixl-ui/commit/32d451b0bee081213b63c82978e408c2bc88dfe1))
* **overlays:** make dialog dismissal and tooltips accessible on touch screens ([0d51aa8](https://github.com/rixlhq/rixl-ui/commit/0d51aa88475321e3788182800a06d8a367f47707))
* **tooltip:** toggle touch tooltips on the completed click ([51952d4](https://github.com/rixlhq/rixl-ui/commit/51952d4f42f22f77c50fcf36edbe549d0d3fbaf4))

## [0.13.0](https://github.com/rixlhq/rixl-ui/compare/@rixl/ui-v0.12.0...@rixl/ui-v0.13.0) (2026-12-31)


### ⚠ BREAKING CHANGES

* **config:** The package now declares Node.js 26 as its minimum supported version.

### Performance Improvements

* **glass:** blur only surfaces that float over content ([25e0c88](https://github.com/rixlhq/rixl-ui/commit/25e0c8897f8eef315db9cd729800d774950acfea))
* **glass:** blur only surfaces that float over content ([cdee1ec](https://github.com/rixlhq/rixl-ui/commit/cdee1ec5d125a27fa012ed7402369af811ce54e8))


### Build System

* **config:** require Node 26 and use the default pack target ([#135](https://github.com/rixlhq/rixl-ui/issues/135)) ([a09644c](https://github.com/rixlhq/rixl-ui/commit/a09644cedc8b44e1a4e442e9745aef851d7e3478))

## [0.12.0](https://github.com/rixlhq/rixl-ui/compare/@rixl/ui-v0.11.0...@rixl/ui-v0.12.0) (2026-12-19)


### ⚠ BREAKING CHANGES

* **avatar:** AvatarFallback and AvatarFallbackProps have been removed from @rixl/ui/avatar. Remove <AvatarFallback> and rely on <Avatar name={...}> or <AvatarImage alt={...}> for automatic fold artwork.

### Features

* **avatar:** remove AvatarFallback ([80eabc7](https://github.com/rixlhq/rixl-ui/commit/80eabc7391680dbcaa55c8dededba48451988b0e))


### Bug Fixes

* **avatar:** show muted surface while loading and mount image immediately ([b8776ba](https://github.com/rixlhq/rixl-ui/commit/b8776bac12f637e86e97f7b384ab2278f9053393))

## [0.11.0](https://github.com/rixlhq/rixl-ui/compare/@rixl/ui-v0.10.0...@rixl/ui-v0.11.0) (2026-12-19)


### Features

* **avatar:** generate fold fallback artwork automatically ([9bebd27](https://github.com/rixlhq/rixl-ui/commit/9bebd278f704add32eb4264b4ad1692d8623d8b3))


### Bug Fixes

* **avatar:** balance fold geometry with even band-fitted shading ([60ad129](https://github.com/rixlhq/rixl-ui/commit/60ad129f01b07efad0e26d60b19c3195fb2ff848))

## [0.10.0](https://github.com/rixlhq/rixl-ui/compare/@rixl/ui-v0.9.0...@rixl/ui-v0.10.0) (2026-12-18)


### Features

* **button:** give primary actions contrasting glass by default ([607b088](https://github.com/rixlhq/rixl-ui/commit/607b088fc3dff192ae8d5f9a47e7b1b423bd555d))
* **glass:** share a translucent rim across scrollable popups ([1a188a8](https://github.com/rixlhq/rixl-ui/commit/1a188a852382d059d2071f13c32653dfd4ef2c82))
* **switch:** follow horizontal drags and settle on release ([9647cef](https://github.com/rixlhq/rixl-ui/commit/9647cefed17978d85761b58231299ec7a32bf4a5))
* **toaster:** share Banner glass and keep floating messages readable ([cca413a](https://github.com/rixlhq/rixl-ui/commit/cca413af8505b2008908ed8f7913fd97ea5c3086))
* **ui:** rename Alert to Banner and refresh feedback surfaces ([66e8e30](https://github.com/rixlhq/rixl-ui/commit/66e8e30826d076802b6c0c8c121bf3d35c0a9ee0))


### Bug Fixes

* **controls:** align single-line controls and reserve sidebar label space ([bb9f22c](https://github.com/rixlhq/rixl-ui/commit/bb9f22ca0cf9694e154b42fd287c5d2eaffa2c57))
* **controls:** keep checkbox marks visible and tab indicators aligned ([c17731b](https://github.com/rixlhq/rixl-ui/commit/c17731b53b053cc483a49becc351e61700fcf5f0))
* **controls:** show a hand on slider and selection targets ([5eed447](https://github.com/rixlhq/rixl-ui/commit/5eed4475bac010eeca445b9848cee7c57fb95bf0))
* **dialog:** keep dismissal controls clear of display cutouts ([6273585](https://github.com/rixlhq/rixl-ui/commit/6273585340175d55bb1b8a1acf7df8c00206759d))
* **docs:** replace hover underlines with Glass tint and color feedback ([989e9d1](https://github.com/rixlhq/rixl-ui/commit/989e9d179fac435b00abbf55d37da49c5a238fd3))
* **glass:** restore Safari rendering and simplify field focus ([2c6246b](https://github.com/rixlhq/rixl-ui/commit/2c6246bc4af1c4a11a375a59dedb4c16bcd6d718))
* **glass:** slow Glow and ease nearby page reflections back to rest ([fdd6ef9](https://github.com/rixlhq/rixl-ui/commit/fdd6ef9389db94dcb8ae726f67540307d13335ec))
* **input:** show Glass field focus along the lower edge ([fe2d62c](https://github.com/rixlhq/rixl-ui/commit/fe2d62cb82312348fb5dafbc3207a5ae064b5e31))
* **select:** align searchable rows and bring out glass popup shading ([b57d177](https://github.com/rixlhq/rixl-ui/commit/b57d17728737759ad18cae74db29c178b75590f0))
* **select:** let users explicitly clear a searchable choice ([c53e714](https://github.com/rixlhq/rixl-ui/commit/c53e714fa4ebf3c9264837c22de3abd9c8f07b97))
* **select:** preserve choices during search and hide stale results ([9f2e086](https://github.com/rixlhq/rixl-ui/commit/9f2e0867dbb5d103d80bc34d21e7f80a4da68e6e))
* **ui:** balance glass control spacing, contrast and rim alignment ([a9a63a8](https://github.com/rixlhq/rixl-ui/commit/a9a63a8471d54e44d5bb0ea7a52b19e9ff5594d6))
* **ui:** share action cursors across toggles, triggers and sidebar controls ([60bfbd1](https://github.com/rixlhq/rixl-ui/commit/60bfbd1b416c9f3bcb43b5e60385fbe1f8882e74))


### Performance Improvements

* **tokens:** add metric-matched system fallbacks for webfonts ([e9a3a53](https://github.com/rixlhq/rixl-ui/commit/e9a3a538efa080174f827e2a9c66d6f0c345497f))

## [0.9.0](https://github.com/rixlhq/rixl-ui/compare/@rixl/ui-v0.8.0...@rixl/ui-v0.9.0) (2026-12-14)


### Features

* **dialog:** add named close buttons and edge placements ([5a6feed](https://github.com/rixlhq/rixl-ui/commit/5a6feedff2afb5c63ab6a8b6c747d19f47e92a01))
* **file-picker:** validate native selections and drops together ([f5c69b5](https://github.com/rixlhq/rixl-ui/commit/f5c69b5bf74e99c6ea83ff6f3a5e59a47dcec94d))
* **select:** share Field and support searchable single and multiple choices ([052fe6a](https://github.com/rixlhq/rixl-ui/commit/052fe6aafc25af14c3b4c8e1518a55ae2ab7d3cf))
* **table:** support controlled sorting, sticky columns and page selection ([4f1b60a](https://github.com/rixlhq/rixl-ui/commit/4f1b60a3f40e168dd2160316f2d09034d2f722af))


### Bug Fixes

* **select:** support Base UI 1.7 with primitive option IDs ([812f32e](https://github.com/rixlhq/rixl-ui/commit/812f32ed5a593737a5402ba07a1b0b8faf12f864))
* **select:** use the muted surface token for selected values ([2f94568](https://github.com/rixlhq/rixl-ui/commit/2f94568ecbf45c4a5bf7fcbddd31345f11fb9754))

## [0.8.0](https://github.com/rixlhq/rixl-ui/compare/@rixl/ui-v0.7.0...@rixl/ui-v0.8.0) (2026-12-14)


### ⚠ BREAKING CHANGES

* **glass:** Replace named Button and Badge glass values with the bare glass prop. Custom controls use rixl-glass without data-surface or data-contrast. The fill, ink and solid tokens now use the --rixl-glass prefix.

### Features

* **glass:** light the rim and shade wide fields vertically ([8a33f16](https://github.com/rixlhq/rixl-ui/commit/8a33f160c7e0818dd84d416e3bf828124f022e79))
* **glass:** replace named materials with a single boolean glass prop ([60b0ef0](https://github.com/rixlhq/rixl-ui/commit/60b0ef00444adbd3772a46916e449ba4232cf03c))
* **glass:** share pointer lighting across a page or section ([057bbef](https://github.com/rixlhq/rixl-ui/commit/057bbefa32580164045ea49bd4a07aeefa04ad5e))
* **glass:** sweep the hovered control with local CSS and preserve Glow steering ([9aec0c5](https://github.com/rixlhq/rixl-ui/commit/9aec0c55161f888924814f8575eb3861532cc167))
* **pagination:** add optional page size and page selectors ([946bcbc](https://github.com/rixlhq/rixl-ui/commit/946bcbcb477acdd6b11c07a21aa4a80fa0b5fc33))


### Bug Fixes

* **button:** preserve glass translucency on hover and press ([f6eb6ad](https://github.com/rixlhq/rixl-ui/commit/f6eb6adfd964527c7aa1cde38f2b09bb7bb73af8))
* **controls:** retain the sidebar shadow override and verify glass fills ([beb2c70](https://github.com/rixlhq/rixl-ui/commit/beb2c70fab289c3208ac0664dab1a04f9742c05f))
* **controls:** show press feedback while touching controls and labels ([d2d0448](https://github.com/rixlhq/rixl-ui/commit/d2d0448dbfb4d9c94de1748fc6cb5cf8874ffc8e))
* **controls:** use Pearl on checkbox, radio and switch controls ([30bf50e](https://github.com/rixlhq/rixl-ui/commit/30bf50ec5fa04cb467e0d919e7c3d5995becc56d))
* **copy-block:** fade hidden edges while scrolling without focus ([cfd82b9](https://github.com/rixlhq/rixl-ui/commit/cfd82b92b54e9b235fea149c4978f80b26f06ade))
* **copy-block:** keep long values on one glass row ([8e85aaf](https://github.com/rixlhq/rixl-ui/commit/8e85aaff01c304376a7e4d0653675392490449df))
* **copy-block:** preserve value markup and demonstrate overflow in docs ([06d70c8](https://github.com/rixlhq/rixl-ui/commit/06d70c8628149f0a282947c8801e0b64c58a7ede))
* **fields:** preserve shared validation transition timing ([6a6d006](https://github.com/rixlhq/rixl-ui/commit/6a6d0069031cb35c817cd041525e5bd9bcd5fb6b))
* **fields:** use one glass rim through hover, press and open states ([02d35c3](https://github.com/rixlhq/rixl-ui/commit/02d35c3e96e472b989b304dcc3e29fdd619ecf83))
* **glass:** align reflections with borders and thin the media rim ([4902ea8](https://github.com/rixlhq/rixl-ui/commit/4902ea87626fe41e7d06bc2ff09ae49bfea9a1a0))
* **glass:** scale slider reflections and separate dark switch states ([b8b9684](https://github.com/rixlhq/rixl-ui/commit/b8b9684aedd3775f752d7b86b623098b125a7191))
* **glass:** steer the static rim gradient with Glow ([8ad53ec](https://github.com/rixlhq/rixl-ui/commit/8ad53ecac4600ae4e4ca6d8915d1e4d1dbaa37d9))
* **input-otp:** draw one glass rim around the entire code ([6c34916](https://github.com/rixlhq/rixl-ui/commit/6c34916596c047cc88b6b1dda11b62db94423f32))
* **input-otp:** light the glass slots when the shared input is hovered ([20f4756](https://github.com/rixlhq/rixl-ui/commit/20f4756152fe3534c5c7cfce48a46369d7765529))
* **input:** share Pearl fields and soften focus and text selection ([d6f7b27](https://github.com/rixlhq/rixl-ui/commit/d6f7b2708e105daf08bced6bf97979971790bfe7))
* **pagination:** fit the page size pill to the value and inline chevron ([949fb5c](https://github.com/rixlhq/rixl-ui/commit/949fb5c4f6246ac320d4ec5fc2e5b64656f7b69f))
* **pagination:** group the size picker with the result range ([76ad08e](https://github.com/rixlhq/rixl-ui/commit/76ad08e1acde4eb87dfc997ec56ffb158ade299b))
* **pagination:** round arrow targets and center page size digits ([9874ddd](https://github.com/rixlhq/rixl-ui/commit/9874ddd2af4f75dfbf54617fb3896e0e985dcbd5))
* **pagination:** show the current page in Pearl glass controls ([408cf08](https://github.com/rixlhq/rixl-ui/commit/408cf08dc072ec6089ac992ac59f6c093b0762a4))
* **slider:** share Pearl tracks with progress and focus the active thumb ([969906d](https://github.com/rixlhq/rixl-ui/commit/969906d1cd707b6ea9d365775a91e3b60c27048d))
* **switch:** increase contrast behind the Pearl thumb when off ([6cb2d87](https://github.com/rixlhq/rixl-ui/commit/6cb2d8785572d1125c5cb22af6ac61f2d2253b33))
* **ui:** preserve touch feedback under reduced motion ([47776f7](https://github.com/rixlhq/rixl-ui/commit/47776f77ebc29ab71ec3bc9629c3cc5cd2b9ed6b))
* **ui:** show touch feedback and keep navbar Search glass ([7f5046a](https://github.com/rixlhq/rixl-ui/commit/7f5046a66d35dda278bbdbac5a661518115628ee))


### Reverts

* **glass:** keep page-wide pointer tracking in the demo only ([d1aa0ca](https://github.com/rixlhq/rixl-ui/commit/d1aa0ca030b241fa88481dcb1d019cbea21d09be))
* **glass:** remove the automatic hover sweep and keep Rixl rim modes ([bd93bd8](https://github.com/rixlhq/rixl-ui/commit/bd93bd84f9b213e9a7dcdd2f31197d2f4e853eec))

## [0.7.0](https://github.com/rixlhq/rixl-ui/compare/@rixl/ui-v0.6.0...@rixl/ui-v0.7.0) (2026-12-13)


### Features

* **button:** default secondary to Pearl and share rim motion with Badge and Tabs ([d67d3c0](https://github.com/rixlhq/rixl-ui/commit/d67d3c03bf06d6d11ee658cf573f09654f40f9e6))
* **controls:** use pill actions and Pearl navigation ([b7cc953](https://github.com/rixlhq/rixl-ui/commit/b7cc9538d7ad2c8e259d0e1216f59237afc13b46))
* **tokens:** add opt-in Glow and Sweep glass reflections ([40fbe6b](https://github.com/rixlhq/rixl-ui/commit/40fbe6b6c0ff9c803cddb8370c2cb787f7c02647))
* **tokens:** bring Return surfaces and media glass to the preset ([4ea82c9](https://github.com/rixlhq/rixl-ui/commit/4ea82c9e498a24e2ed79f53da0c0966d935882e0))
* **ui:** refine field focus, popup geometry and data typography ([85763a5](https://github.com/rixlhq/rixl-ui/commit/85763a5f5d2932ac6b7081e3c263954b042b7150))


### Bug Fixes

* **button:** pair Pearl ink with its own hover and press fills ([66c46d1](https://github.com/rixlhq/rixl-ui/commit/66c46d1dcb1ee5f9bd9624af3a577be76da060f4))
* **button:** retain nested controls when switching glass rims ([d49b0de](https://github.com/rixlhq/rixl-ui/commit/d49b0de1afe625e31fe5fc915b48506be6120f14))
* **controls:** let consumer utilities replace Pearl defaults ([99ccb3c](https://github.com/rixlhq/rixl-ui/commit/99ccb3c1df4133b43303121d452a2370d8c97dd4))
* **tokens:** keep dark Pearl legible over bright media ([8d466bf](https://github.com/rixlhq/rixl-ui/commit/8d466bff34909561823708d0d3cc2a2103ab7478))
* **tokens:** keep Original transparent and isolate Clear photo edges ([b8d86c7](https://github.com/rixlhq/rixl-ui/commit/b8d86c78baee2835a2f9e2d976214b4d5afdf8c4))

## [0.6.0](https://github.com/rixlhq/rixl-ui/compare/@rixl/ui-v0.5.0...@rixl/ui-v0.6.0) (2026-12-12)


### ⚠ BREAKING CHANGES

* **styles:** data-theme is removed with no alias. Replace data-theme="dark"/"light" with the .dark/.light classes on <html> or any subtree, and add @custom-variant dark (&:where(.dark, .dark *)); to the app CSS if you use dark: utilities. .light and .dark are now reserved theme classes.

### Features

* **slider:** show optional localized values ([11ea27c](https://github.com/rixlhq/rixl-ui/commit/11ea27ceb458f3f4c162467f32b4411b9e9de774))
* **styles:** opt into dark mode with the .dark class ([#84](https://github.com/rixlhq/rixl-ui/issues/84)) ([33646ed](https://github.com/rixlhq/rixl-ui/commit/33646eda63f5a4d1f3d83dfc1a40e67cd0ce1758))


### Bug Fixes

* **button-group:** preserve split corners when the menu opens ([9a5e469](https://github.com/rixlhq/rixl-ui/commit/9a5e4694cd2efbc3214e778291e189411b2e7400))
* **button:** stabilize loading, split actions and destructive contrast ([ac79cf3](https://github.com/rixlhq/rixl-ui/commit/ac79cf360060d5faba5e5154bffa8367a26eb2f2))
* **controls:** separate toggle focus from state and disabled labels ([2bbd4cc](https://github.com/rixlhq/rixl-ui/commit/2bbd4cc3712f0e10e5814027eb40630350c28d54))
* **copy-block:** make long values keyboard scrollable in either direction ([7584cbc](https://github.com/rixlhq/rixl-ui/commit/7584cbc36e5006c4e60cafe646a221b061415722))
* **copy-block:** reset revealed values and cancel obsolete feedback ([c520ece](https://github.com/rixlhq/rixl-ui/commit/c520ece9bfe45a19202b9463ea6e3c5b7f04b1ca))
* **copy-block:** show the start of plain values across writing directions ([8ac0e2e](https://github.com/rixlhq/rixl-ui/commit/8ac0e2e2afcab8a1b258991d5e0e646f3a23c912))
* **date-picker:** stack whole months in narrow containers ([f0ee36e](https://github.com/rixlhq/rixl-ui/commit/f0ee36eed6b97a974de3eea0aba2d33884efd728))
* **fields:** keep keyboard focus distinct from validation ([0541b96](https://github.com/rixlhq/rixl-ui/commit/0541b96e9a3a10d7df1dcd9fa585d3c6979f958f))
* **input-otp:** fit and name verification code fields ([75a6456](https://github.com/rixlhq/rixl-ui/commit/75a6456152db7c77d1c9430a6d734f67acacff5b))
* **pagination:** group page jumps into a muted control cluster ([926fc2c](https://github.com/rixlhq/rixl-ui/commit/926fc2cbf452f7e64a3baf25e053835a6532e20f))
* **pagination:** isolate page entry from form submission and repeated requests ([81e1ec1](https://github.com/rixlhq/rixl-ui/commit/81e1ec14a6c6f1e32ac39e89ff9a8e6760b72383))
* **pagination:** reflow controls in narrow previews ([13a2bf4](https://github.com/rixlhq/rixl-ui/commit/13a2bf42aa0cf80f3e0a8dad4866319d31e6c8cf))
* **popover:** keep popup anchors stationary through press and release ([1717640](https://github.com/rixlhq/rixl-ui/commit/1717640a0f219a0e9a2110889c602c0fc36af124))
* **popup:** separate keyboard highlight from selection ([04e1469](https://github.com/rixlhq/rixl-ui/commit/04e146938ca1ba6387533f36ab672b9be5d4e7fb))
* **sidebar:** preserve uncontrolled toggling with change listeners ([52cbaee](https://github.com/rixlhq/rixl-ui/commit/52cbaeea75900585c3cff1d1d03ee5edba13afb9))
* **sidebar:** slide offcanvas panels with translate and hide collapsed links from Tab ([17053e3](https://github.com/rixlhq/rixl-ui/commit/17053e3d3b5d909a0a24e87d165441ccc2e0c53c))
* **tabs:** clear overflow state when scrolling is disabled ([5fdf1d7](https://github.com/rixlhq/rixl-ui/commit/5fdf1d75b91c7bcdb600d47b941821e98ec90b59))
* **ui:** contain overview previews and preserve popup focus contrast ([9d34802](https://github.com/rixlhq/rixl-ui/commit/9d3480285d34b5a9379a3685a8fe54a894f19b62))


### Performance Improvements

* **controls:** crossfade copy feedback and guard stationary button hover ([24c9c10](https://github.com/rixlhq/rixl-ui/commit/24c9c1097735f22bee9304923f980795d0679c97))
* **progress:** animate the normalized fill without resizing the track contents ([e3e42f5](https://github.com/rixlhq/rixl-ui/commit/e3e42f5a3dc8a3708eecdca9db6d1f67cccda201))
* **ui:** keep sidebar icons stable and measure overflow once on mount ([cade991](https://github.com/rixlhq/rixl-ui/commit/cade991971813d54e764b28fb8ce767e9cb6e86b))

## [0.5.0](https://github.com/rixlhq/rixl-ui/compare/@rixl/ui-v0.4.0...@rixl/ui-v0.5.0) (2026-11-30)


### ⚠ BREAKING CHANGES

* **sidebar:** the data-sidebar attributes are removed; every part already carries data-slot, which is the supported selector hook. The one internal selector that read data-sidebar (end padding for a menu action) now reads data-slot=sidebar-menu-action.
* **copy-block:** CopyBlock's `value` prop is now `text`, as in Kumo's ClipboardText. `labels` gains revealAction and hideAction.
* **progress:** className on Progress styles the wrapper, not the bar. Move height and colour classes to trackClassName and indicatorClassName.
* **tooltip:** TooltipTrigger and TooltipContent are removed; use <Tooltip content render side align delay closeDelay>children</Tooltip>. SidebarMenuButton's object tooltip is {content, side, align} instead of the popup's props.
* **button:** Button size "default" is now "base"; sizes "icon", "icon-sm", "icon-xs" and "icon-lg" are replaced by shape="square" with size "base", "sm", "xs" and "lg".
* **button:** Button variant "default" is now "primary"; variant "link" is removed (use "ghost" for an anchor styled as a button).
* **tabs:** Tabs size "md" is now "base".
* **dialog:** DialogContent size "default" is now "base".
* **empty:** Empty size "default" is now "base".
* **radio-group:** RadioGroup renders a <fieldset role="radiogroup"> in place of a <div role="radiogroup">, so its ref is an HTMLFieldSetElement. Its items sit in an inner wrapper (data-slot="radio-group-items") that lays them out, so a className that arranged them on the root now goes on the fieldset and no longer reaches the items. className is a string; render is no longer a prop.
* **label:** RixlLocaleProvider translations={{input: {optional}}} is now translations={{label: {optional}}}, and the InputFieldLabels type is LabelLabels, exported from @rixl/ui/label. labels={{optional}} on Input, InputArea, InputGroup and Select is unchanged.
* **classes:** buttonPressClasses is no longer exported from @rixl/ui/button. Use active:scale-[var(--rixl-press-scale)]
* **dropdown-menu:** DropdownMenuItem variant="destructive" is now variant="danger", and data-variant carries "danger".
* **collapsible:** CollapsibleContent and CollapsibleContentProps are removed from @rixl/ui/collapsible and the package barrel. Use CollapsiblePanel and CollapsiblePanelProps.
* **empty:** Empty no longer accepts commandTitle; pass commandLine alone.
* **copy-block:** CopyBlock labels is {copyAction, copied}; labels.copy, labels.copying and labels.error are removed, and the tooltip only renders when the tooltip prop is set. The provider group copyBlock takes the same keys. RixlTranslations["pagination"] as a labels type is now PaginationLabels. Empty's command copy button is named "Copy to clipboard".
* **tokens:** the preset now redefines Tailwind's `rounded-xs|sm|md|lg|xl`, `shadow-xs|sm|md|lg`, `ease-out` and `ease-in-out` in the consuming app, so those utilities resolve to the Rixl tokens instead of Tailwind's defaults. The custom utilities are removed; rename them: rounded-rixl-{xs,sm,md,lg,xl} -> rounded-{xs,sm,md,lg,xl} (also rounded-s-*, rounded-t-*, and variant prefixes), rounded-rixl-full -> rounded-full, shadow-rixl-{xs,sm,md,lg} -> shadow-{xs,sm,md,lg}, ease-rixl-out -> ease-out, ease-rixl-in-out -> ease-in-out, ease-rixl-drawer -> ease-(--rixl-ease-drawer), duration-rixl-{fast,base,slow} -> duration-(--rixl-motion-{fast,base,slow}), duration-sidebar -> duration-(--rixl-motion-sidebar), ease-curve-sidebar -> ease-(--rixl-ease-drawer).
* **cn:** className no longer replaces rixl-* token utilities (radius, shadow, easing, duration, colour). `rounded-full` beside `rounded-rixl-md` now keeps both classes and CSS order decides.
* **tabs:** Tabs no longer accepts `fullWidth`. Pass `className="w-full"` to TabsList and `className="flex-1"` to each TabsTrigger instead.
* **toaster:** Empty no longer takes labels; pass commandTitle with commandLine.
* **sidebar:** Sidebar, SidebarTrigger and SidebarRail no longer take labels; pass aria-label.
* **tabs:** TabsList and BreadcrumbEllipsis no longer take labels.
* **input:** replace labels={{moreInformation}} with labelTooltipAriaLabel, and set the optional text through RixlLocaleProvider.
* **dialog:** render DialogClose with your own Button and aria-label.
* **date-picker:** a DatePicker in a container that is not a Popover, Card or Dialog now draws its own border, background and shadow, and one in those containers loses its p-3. Pass className="border-0 bg-transparent p-0 shadow-none" to remove the surface.
* **copy-block:** CopyBlock no longer accepts tooltipText; pass labels={{copy: () => "..."}}.
* **pagination:** Pagination props and parts are renamed or removed.
* **pagination:** PaginationPageSize props are SelectTrigger (button) attributes instead of select attributes, and its ref reaches the trigger button.
* **select:** SelectTrigger size "default" is removed; use "base" or omit it. The trigger is w-full instead of w-fit; pass a width through className.
* **table:** replace <tr data-state="selected"> with <tr aria-selected="true">.
* **button:** replace <Button color="destructive"> with <Button variant="destructive"> and color="primary" with variant="default". A color prop is now an ordinary HTML attribute.
* **date-picker:** replace value/onSelect with selected/onChange, pass mode explicitly, and add showOutsideDays to multi-month grids that relied on outside days showing.
* **alert:** Alert no longer renders role="alert". A static banner was announced assertively on mount. Pass role="alert" for an urgent message that appears after load, or role="status" for a polite one; a banner present at page load needs no role.
* **dialog:** DialogContent no longer accepts the side prop and the edge presentation is gone. There is no replacement in the library; build a panel on @base-ui/react/dialog if one is needed. The Sheet exports that relied on it were removed in the previous breaking commit.
* **dialog:** @rixl/ui/alert-dialog, @rixl/ui/sheet and every AlertDialog* and Sheet* export (components and *Props types) are removed.
* **card:** `Card` and `cardVariants` no longer accept `interactive`. Delete the prop: `<Card interactive>` renders the same as `<Card>`. For a clickable card, put a Button or link inside it, or pass `onClick`, `role` and `tabIndex` to the Card yourself.
* **date-picker:** `@rixl/ui/calendar` is removed, with `Calendar`, `CalendarProps`, `CalendarDayButton` and `CalendarDayButtonProps`. The `DatePickerCalendar`, `DatePickerCalendarProps`, `DatePickerCalendarDayButton` and `DatePickerCalendarDayButtonProps` exports of `@rixl/ui/date-picker` are removed too.
* **input:** inputSize, variant on Input, and resolveInputSize are removed. Migration:
    - inputSize="sm" -> size="sm"; inputSize="default" -> size="base" (the
      default); inputSize="lg" -> size="lg".
    - size="xs" now renders h-7 where it used to render h-8.
    - variant="error" -> error="Message", or aria-invalid for styling only.
    - inputVariants({inputSize}) -> inputVariants({size}).
* **empty:** `size="compact"` is now `size="sm"`, and Empty no longer renders a default info icon. Pass `icon={<InfoIcon />}` to keep it.
* **empty:** `@rixl/ui/empty-state` and `EmptyState` are removed. Use `Empty` from `@rixl/ui/empty`: `<EmptyState icon={X} action={{label, onClick}} />` becomes `<Empty icon={<X />} action={<Button onClick={onClick}>{label}</Button>} />`.
* **input:** Input no longer accepts `startIcon`, `endIcon` or `wrapperClassName`, and a plain Input inside InputGroup no longer reads the group's required/disabled. Migration:
    - <Input startIcon={<SearchIcon/>} aria-label="Search" /> becomes
      <InputGroup><InputGroupAddon><SearchIcon/></InputGroupAddon>
      <InputGroupInput aria-label="Search" /></InputGroup>
    - endIcon becomes <InputGroupAddon align="end"> after the input.
    - <InputGroup><Input/></InputGroup> becomes
      <InputGroup><InputGroupInput/></InputGroup>.
    - Selectors on [data-slot=input-wrapper] are gone; inside a group the input
      has data-slot=input-group-input.
    Docs showcases and the docs component search move to InputGroup.
* **input:** removed `@rixl/ui/field`, `@rixl/ui/input-area` and `@rixl/ui/textarea`, plus the exports FieldRoot, FieldLabel, FieldDescription, FieldError, normalizeFieldError, FieldErrorMatch, FieldErrorProp, NormalizedFieldError, FieldRootProps, FieldRootActions, FieldLabelProps, FieldDescriptionProps, FieldErrorProps and Textarea/TextareaProps. Migration:
    - FieldRoot + FieldLabel + Input + FieldDescription + FieldError becomes
      <Input label description error />; a custom `validate` becomes `error`
      (string, or {message, match}).
    - import {InputArea} from "@rixl/ui/input" (also replaces Textarea).
    - Selectors on data-slot field, field-label, field-description, field-error
      become input-field, input-label, input-description, input-error.
    - The new error type names are InputErrorProp and InputErrorMatch.

### Features

* **alert:** render no implicit role and let titles wrap ([e33cd23](https://github.com/rixlhq/rixl-ui/commit/e33cd2382d0f69436726834f0d833a66664fbd8b))
* **breadcrumb:** add size, icon and a loading current page ([3ceb4bc](https://github.com/rixlhq/rixl-ui/commit/3ceb4bc05af01765fceab3a239b8413378449e6b))
* **breadcrumb:** name the landmark and ellipsis from the locale provider ([ff782e1](https://github.com/rixlhq/rixl-ui/commit/ff782e1d1be8e93d883c448f383d2c8ca6ce53db))
* **button:** add a title prop that wraps the button in a tooltip and names it ([c2f20ce](https://github.com/rixlhq/rixl-ui/commit/c2f20ce1990088b82cf07b174c03d920bb3855db))
* **button:** add an icon prop rendered before the children ([48e39f0](https://github.com/rixlhq/rixl-ui/commit/48e39f01950c362eb03b0c018d1d0869c05ba2ac))
* **button:** name the filled variant primary, add secondary-destructive, drop link ([ca3a8db](https://github.com/rixlhq/rixl-ui/commit/ca3a8db83d9d59545d50af546c3505368fe67ee5))
* **button:** remove the color alias for variant ([ca38d80](https://github.com/rixlhq/rixl-ui/commit/ca38d8003d20b2d1ed5bc274c73a11ebf79dddd1))
* **button:** sizes xs|sm|base|lg and a shape prop replace the icon sizes ([aebe640](https://github.com/rixlhq/rixl-ui/commit/aebe640630f427336211887f756617944dca582a))
* **card:** remove the interactive prop ([3e51182](https://github.com/rixlhq/rixl-ui/commit/3e51182e122e5ace3acc756f3d2657e96a0cd4d6))
* **checkbox:** add CheckboxGroup with legend, description, error and orientation ([b8a6b44](https://github.com/rixlhq/rixl-ui/commit/b8a6b44eaf3db22bfa788eb14e9173d0a0bb2740))
* **checkbox:** take label, labelTooltip, controlFirst, required and variant, as in Kumo ([d98ff13](https://github.com/rixlhq/rixl-ui/commit/d98ff13deefd50c24047e2c5fa99a56662a201d8))
* **collapsible:** drop the CollapsibleContent alias, as in Kumo ([2ab26b5](https://github.com/rixlhq/rixl-ui/commit/2ab26b581c2d5b309de0b34cccf6d3e4ad2142b1))
* **copy-block:** own each component's English defaults and follow Kumo's ClipboardText ([59c95f1](https://github.com/rixlhq/rixl-ui/commit/59c95f12323330ae591e601be023bd7b953dcffe))
* **copy-block:** rename value to text; add textToCopy, size and masked ([d7bdf7e](https://github.com/rixlhq/rixl-ui/commit/d7bdf7e4f4836ee144e3ce974851fb27956cf43c))
* **copy-block:** take labels and drop tooltipText ([1554c16](https://github.com/rixlhq/rixl-ui/commit/1554c16902918844fe9dd2b3d4f610a23ae1afd6))
* **date-picker:** draw a surface standalone and defer to Popover, Card and Dialog ([e0b0ba1](https://github.com/rixlhq/rixl-ui/commit/e0b0ba1f5c82c0dadb066b4aa53df725835f73b4))
* **date-picker:** match Kumo's selected/onChange API ([d001395](https://github.com/rixlhq/rixl-ui/commit/d0013953f4be154ef04bb2220afc8b839780fdec))
* **date-picker:** name month navigation from the locale provider ([9ede1d4](https://github.com/rixlhq/rixl-ui/commit/9ede1d4f8d063f02d8019e6246420a67dbff7439))
* **date-picker:** remove calendar entry and DatePickerCalendar aliases ([e982e3c](https://github.com/rixlhq/rixl-ui/commit/e982e3c266118294628f0a9d0c523437339e0a8e))
* **dialog:** name the middle size base ([37b3daa](https://github.com/rixlhq/rixl-ui/commit/37b3daaa991153cecc02438c7a9cced2e06f1a78))
* **dialog:** remove side from DialogContent ([5a6b5df](https://github.com/rixlhq/rixl-ui/commit/5a6b5df93d5370862e5de4687dac5f9cf85ccd68))
* **dialog:** remove the Sheet and AlertDialog aliases ([4c2bfbd](https://github.com/rixlhq/rixl-ui/commit/4c2bfbd411276fe2f42722b66eab03a71e3fe7e1))
* **dialog:** share one content base between dialog and alertdialog through a placement variant ([f9cadcf](https://github.com/rixlhq/rixl-ui/commit/f9cadcf05af9548521d575f34bc935950594eb03))
* **dialog:** stop rendering a close button of our own ([f49c5dc](https://github.com/rixlhq/rixl-ui/commit/f49c5dc71cd5373e64c8e36782fc9cfa8bcc6cb0))
* **direction-provider:** re-export Base UI's DirectionProvider ([46b744c](https://github.com/rixlhq/rixl-ui/commit/46b744cd6361bea810bbf3d1b5fdec6d2b94149d))
* **dropdown-menu:** rename the item variant destructive to danger, as in Kumo ([5b72adb](https://github.com/rixlhq/rixl-ui/commit/5b72adbc78100ed3e5990a5753a206c5e7acfdbd))
* **empty:** add a copyable commandLine ([7abc3e5](https://github.com/rixlhq/rixl-ui/commit/7abc3e574c6888182c24abaee892dbc47ac82f3b))
* **empty:** name the middle size base ([ae62523](https://github.com/rixlhq/rixl-ui/commit/ae625232b0760d15c87ef80b6e808f4d59d33966))
* **empty:** remove the deprecated EmptyState ([74a9fce](https://github.com/rixlhq/rixl-ui/commit/74a9fcecbfa4844e4467a21da760c76274076425))
* **empty:** size scale, optional icon and heading level ([d29b59c](https://github.com/rixlhq/rixl-ui/commit/d29b59c35b8c72e1ce244798e131582e666455a8))
* **empty:** take a command line alone, as in Kumo ([3385670](https://github.com/rixlhq/rixl-ui/commit/33856703b7dccd4c7092e2939192db2e299d0c5b))
* **empty:** take labels for the command block title ([4f851f1](https://github.com/rixlhq/rixl-ui/commit/4f851f1d3d7912b4ade5cd9a32da16c12a13b12c))
* **input-group:** add tooltip and tooltipSide to InputGroupButton ([376717f](https://github.com/rixlhq/rixl-ui/commit/376717fd4dee9d02e953de71201e18bde6cfb96b))
* **input:** collapse inputSize and size into one size prop ([74b6133](https://github.com/rixlhq/rixl-ui/commit/74b6133bba68464b5316ee086d10494fe9b457d7))
* **input:** fold Field into Input and InputArea, drop Textarea ([35d7c36](https://github.com/rixlhq/rixl-ui/commit/35d7c36b08b85b2f91eec5950f4acc6a6488593c))
* **input:** move icons and adornments to InputGroup ([2fc4660](https://github.com/rixlhq/rixl-ui/commit/2fc4660ee6cb61d9cf253a31fbb8f05b4fa8c92b))
* **input:** name the label tooltip trigger from a prop ([2684d4d](https://github.com/rixlhq/rixl-ui/commit/2684d4d685e352b5c2cf88990e7369160ff04539))
* **input:** take labels for the field chrome ([ab64026](https://github.com/rixlhq/rixl-ui/commit/ab64026cfcc2dad7f5874c40d9781ffd726facf4))
* **label:** own the optional marker and tooltip, as in Kumo ([a1c2b74](https://github.com/rixlhq/rixl-ui/commit/a1c2b74e289c3af80dff7276aeb76591eec0d781))
* **locale:** add RixlLocaleProvider with English defaults and per-key overrides ([cf893e1](https://github.com/rixlhq/rixl-ui/commit/cf893e14a116b0cc9526081dcdde9fc50078342a))
* **pagination:** read labels from the locale provider ([c29d2bf](https://github.com/rixlhq/rixl-ui/commit/c29d2bf8d7a7eedc8b8d6ae8252d4f1e0e1af6f1))
* **pagination:** render the page-size control with Select ([b4e0bd9](https://github.com/rixlhq/rixl-ui/commit/b4e0bd94ba685c0766ea6c9df131de54dda301de))
* **pagination:** take Kumo's props and drop the legacy model ([8fe6078](https://github.com/rixlhq/rixl-ui/commit/8fe6078a15e12363454170b4684ebb638126d57a))
* **progress:** add label, showValue and customValue, as Kumo's Meter ([53c72ae](https://github.com/rixlhq/rixl-ui/commit/53c72ae19f549330a819e4ad667b0cd3498e09cf))
* **radio-group:** take legend, description, error and orientation, and a label per item ([45808ff](https://github.com/rixlhq/rixl-ui/commit/45808ffa0fe1cdefe4a84377ce33e792cc1ea710))
* **select:** add Kumo's built-in field props ([5d9f883](https://github.com/rixlhq/rixl-ui/commit/5d9f883b54f34092689e7a9f3f311dbb70c8b22a))
* **select:** share Input's control surface and size scale ([01950c8](https://github.com/rixlhq/rixl-ui/commit/01950c8d909296bddc2c4cb18f639d51472da887))
* **sidebar:** name the sidebar parts from props ([309e0f7](https://github.com/rixlhq/rixl-ui/commit/309e0f70afd8f6b86ae20aabedb42adf460deb25))
* **sidebar:** take labels for the toggle and the mobile sheet ([102ef71](https://github.com/rixlhq/rixl-ui/commit/102ef715397721d070442d0fa85bce055f57748f))
* **skeleton:** add a circle shape ([6c336d6](https://github.com/rixlhq/rixl-ui/commit/6c336d699085ab8f36bac8f09538c5c459f56b5d))
* **slider:** publish @rixl/ui/slider ([0c147b4](https://github.com/rixlhq/rixl-ui/commit/0c147b43544aafce8ae5d4bd0303c7f648af3b57))
* **switch:** take label, labelTooltip, controlFirst and required, as in Kumo ([de008f6](https://github.com/rixlhq/rixl-ui/commit/de008f61f4d620fe73de95c76d810d4232d1c878))
* **table:** drop data-state=selected from TableRow ([97a80b9](https://github.com/rixlhq/rixl-ui/commit/97a80b9c43e49a187028e60887d1a78585420654))
* **tabs:** hide the overflow scroll buttons from assistive technology ([9506f22](https://github.com/rixlhq/rixl-ui/commit/9506f2262d9f7abbc1b06d3dbafbece878f45ffe))
* **tabs:** name the middle size base ([5cda0ae](https://github.com/rixlhq/rixl-ui/commit/5cda0aeacfa060b99980bb1f7484710ee81d6fca))
* **tabs:** remove the fullWidth mode ([a612896](https://github.com/rixlhq/rixl-ui/commit/a612896ce38bb0b4f77aed11032c603bfc9cb9d5))
* **tabs:** take labels for the overflow buttons ([a67445f](https://github.com/rixlhq/rixl-ui/commit/a67445fad3fcf2bea514035fb88ee6ce1efa5b51))
* **toaster:** default the region and close-button names to the locale provider ([4aa4ef6](https://github.com/rixlhq/rixl-ui/commit/4aa4ef692ee8f06887dff6992622cbf6fa97cf15))
* **toaster:** leave the toast names to sonner's props ([d439697](https://github.com/rixlhq/rixl-ui/commit/d43969738368256432b93cdd04431565f97e6f4e))
* **tokens:** register radii, shadows and easing on Tailwind's standard theme keys ([1c3cf18](https://github.com/rixlhq/rixl-ui/commit/1c3cf18e6c6bbf7fc6d49f8bb7f83d3f8dd161a7))
* **tooltip:** one Tooltip component with content and render, as in Kumo ([8ef8b03](https://github.com/rixlhq/rixl-ui/commit/8ef8b0356c88f786d2276ceae2e0dc7d40221c5a))


### Bug Fixes

* **avatar:** forward refs to the root, image and fallback ([54118d3](https://github.com/rixlhq/rixl-ui/commit/54118d348f669fbaf7b862734db733a281ba3a47))
* **badge:** use the border token and the shared focus ring ([0366a76](https://github.com/rixlhq/rixl-ui/commit/0366a76f8be31aa2b729e94a018a7462f7bc8c2d))
* **branding:** use canonical company name Rixl Inc., rixl.com and Wilmington DE address ([#79](https://github.com/rixlhq/rixl-ui/issues/79)) ([7a58c2f](https://github.com/rixlhq/rixl-ui/commit/7a58c2ff4da47bf20db345e7affaa416596de12c))
* **breadcrumb:** add a focus ring to links and forward refs ([0eee40b](https://github.com/rixlhq/rixl-ui/commit/0eee40bce0c8e4db705f25aefdd95429f5bd85a8))
* **checkbox,radio-group,switch,select:** style disabled, hover and press on data-disabled ([d1daae1](https://github.com/rixlhq/rixl-ui/commit/d1daae13c23a048aa5eb4e3b02110caeb87bb813))
* **checkbox:** forward refs to the root element ([695dbbd](https://github.com/rixlhq/rixl-ui/commit/695dbbda529e6174069d3a630760f9d21a6dd87e))
* **checkbox:** size the box itself instead of relying on its parent ([aa19a94](https://github.com/rixlhq/rixl-ui/commit/aa19a94bc38e25f677036996e7f839ae5c3b628d))
* **cn:** make composed radius and shadow overrides independent of CSS order ([d15beef](https://github.com/rixlhq/rixl-ui/commit/d15beef8d6f68332eb28401d9e4bce7b77600600))
* **cn:** merge consumer classes against rixl token utilities ([73e1119](https://github.com/rixlhq/rixl-ui/commit/73e111990463c39df18a9d4eb5eb07c5b7f69f93))
* **collapsible:** keep Button press transition on the default trigger ([42a29af](https://github.com/rixlhq/rixl-ui/commit/42a29afedd2473d19c9fe899ed4bd108b3551305))
* **components:** add the missing data-slot attributes and drop the ones Base UI discards ([aa398e4](https://github.com/rixlhq/rixl-ui/commit/aa398e4eb3193ac60202e7d69363004ca954567e))
* **config:** annotate the RTL test helper's return type so vp pack can emit declarations ([f5f9d9a](https://github.com/rixlhq/rixl-ui/commit/f5f9d9af67a907c7908c56f738df8fecace17eaa))
* **date-picker:** fill the cell with the day button and give today, ranges and focus one look ([6f8b9f4](https://github.com/rixlhq/rixl-ui/commit/6f8b9f4818bf9a24ecd6011136b67af8479303a0))
* **date-picker:** flank the caption with the nav buttons so dropdowns fit the grid ([49dc367](https://github.com/rixlhq/rixl-ui/commit/49dc3670b71bbf0ac81fa1ffc918fb1e0eaf5979))
* **date-picker:** let the react-day-picker locale own every calendar string ([154aed4](https://github.com/rixlhq/rixl-ui/commit/154aed44a5ea30e0fea9d19fb5b4002fc383ffb5))
* **date-picker:** round a range band at the edge of a week ([fa01885](https://github.com/rixlhq/rixl-ui/commit/fa01885b8fbcdcaa0e0d9b64389a18d29ff88a65))
* **date-picker:** wrap a long footer instead of widening the calendar ([71c10ff](https://github.com/rixlhq/rixl-ui/commit/71c10ffb9227b1983ce4c612d58d37fe62e1ba35))
* **dialog:** clear the safe-area inset of the edge the close button sits on ([7dbdbe9](https://github.com/rixlhq/rixl-ui/commit/7dbdbe96a6548b791a215792bb222b57ae07516b))
* **dropdown-menu:** forward refs to every part that renders an element ([432cb20](https://github.com/rixlhq/rixl-ui/commit/432cb20bb65351872ca842dd4d034ac56399d994))
* **input-group:** inset buttons evenly and nest their corners ([c8150df](https://github.com/rixlhq/rixl-ui/commit/c8150df496bca6b07b00361bd62be4e040bcb857))
* **input-otp:** forward refs to the input, group, slot and separator ([4ebeec3](https://github.com/rixlhq/rixl-ui/commit/4ebeec3e276edc34d1adcd688208530aa73f675d))
* **label:** forward a ref under React 18 ([b3c5c2d](https://github.com/rixlhq/rixl-ui/commit/b3c5c2d8d7c1bbf6888fc107d101f7e66ca06cdc))
* **pagination:** forward refs to controls, nav buttons and page size ([ae1994f](https://github.com/rixlhq/rixl-ui/commit/ae1994f807cb2159fa4178df6ee1fe6cbdc24a2e))
* **popover:** forward refs to the trigger and the popup ([de836b3](https://github.com/rixlhq/rixl-ui/commit/de836b3268aac5ecf98c64f13a0a97d572032cec))
* **progress:** forward refs to the root element ([f4a79eb](https://github.com/rixlhq/rixl-ui/commit/f4a79eb29c421d0fd7e145e07524a661abe6ffe6))
* **progress:** render indeterminate value as a sliding band ([1c96c4f](https://github.com/rixlhq/rixl-ui/commit/1c96c4f1375d5af1cf378f8aee0275810f3d59f8))
* **radio-group:** forward refs to the root element ([ca35163](https://github.com/rixlhq/rixl-ui/commit/ca351631da77f735dae0fab6a846eb0bcdeb1bf7))
* **select:** forward refs and name each part ([65ab766](https://github.com/rixlhq/rixl-ui/commit/65ab7662011d28cc1c0ce390333a0b5c33ef124d))
* **separator:** forward a ref under React 18 ([4928754](https://github.com/rixlhq/rixl-ui/commit/49287540d4bd088dfefd9bf7518aa76b2686a287))
* **sidebar:** forward refs to every part that renders an element ([cfdcd5c](https://github.com/rixlhq/rixl-ui/commit/cfdcd5c39fd886ca046b09b8e94c660a5bf85d0c))
* **sidebar:** honour --sidebar-width on the mobile sheet ([f39d297](https://github.com/rixlhq/rixl-ui/commit/f39d2978bec44b9c294823866bad3b1d4075b91c))
* **sidebar:** pin and slide the mobile panel by reading direction ([145e0b3](https://github.com/rixlhq/rixl-ui/commit/145e0b3cf7507103729fff082c8af7b7fe59d06e))
* **slider:** name the root in React DevTools ([94b8585](https://github.com/rixlhq/rixl-ui/commit/94b8585b6d85e417ea6ba116254c810704d873dd))
* **switch:** forward refs to the root element ([3895aab](https://github.com/rixlhq/rixl-ui/commit/3895aaba1a386f7b61f200cca0fe0fef00f9847b))
* **switch:** mirror checked thumb translation under rtl ([90fee91](https://github.com/rixlhq/rixl-ui/commit/90fee915ebb00ea6502663742ab53a18d3f3b126))
* **table:** use the border token, support aria-selected, forward refs ([df4a536](https://github.com/rixlhq/rixl-ui/commit/df4a5365252a918d6262d3f4212736ddb058dd2c))
* **toaster:** follow the rixl theme and restyle toast parts from tokens ([869a8d9](https://github.com/rixlhq/rixl-ui/commit/869a8d93ae7bc3d5945a26b79f2f47e23a1f72ae))
* **tokens:** meet AA contrast for success and warning text in light ([43cf87a](https://github.com/rixlhq/rixl-ui/commit/43cf87a49cb396342ac825e0eba004219011e0d6))
* **tokens:** resolve rixl utilities at the element so nested data-theme works ([7e6b6f9](https://github.com/rixlhq/rixl-ui/commit/7e6b6f927882aa744f1031de1fb06fce8aca2b7c))
* **tokens:** tint Alert, Badge and Toaster with one 10% recipe that meets AA ([f9c699a](https://github.com/rixlhq/rixl-ui/commit/f9c699ada3f37ba18536ecc8cc0cc359b827ce5d))
* **tooltip:** forward refs to the trigger and the popup ([0c985f6](https://github.com/rixlhq/rixl-ui/commit/0c985f68c64be2549ecddaf93d10efffd97c586c))
* **tooltip:** inherit delay from the nearest TooltipProvider ([1b37b05](https://github.com/rixlhq/rixl-ui/commit/1b37b05382d74992e528a15216c3e5cdadedd340))


### Performance Improvements

* **build:** leave JSDoc out of dist JS, -7.46 kB ([c1760d7](https://github.com/rixlhq/rixl-ui/commit/c1760d7ee13d9df582267a5b009de66190a71755))
* **skeleton:** sweep shimmer with a translated band ([af535c8](https://github.com/rixlhq/rixl-ui/commit/af535c880c3820a3e299616d36b3f0b8a34ea5fa))


### Code Refactoring

* **classes:** share press, invalid and toggle classes in lib/classes.ts ([d479660](https://github.com/rixlhq/rixl-ui/commit/d479660ecd12ba5a1f1567f7d96c378ae388a84a))
* **cn:** use the cn package as-is, like Kumo ([fdbcf8c](https://github.com/rixlhq/rixl-ui/commit/fdbcf8cec31ee3ec0e4f1c908015c4371db4c44a))
* **sidebar:** drop data-sidebar, hook parts by data-slot ([62b8ae6](https://github.com/rixlhq/rixl-ui/commit/62b8ae61c5754e5da8a89f14e46ce50c456727fb))

## [0.4.0](https://github.com/rixlhq/rixl-ui/compare/@rixl/ui-v0.3.0...@rixl/ui-v0.4.0) (2026-11-17)


### ⚠ BREAKING CHANGES

* **card:** make card a passive surface

### Features

* **empty:** add canonical empty with empty-state adapter ([20fc0f6](https://github.com/rixlhq/rixl-ui/commit/20fc0f602c9d3488bf858c54f537be90aca854db))
* **pagination:** add normalized composable parts and page entry ([38c00c1](https://github.com/rixlhq/rixl-ui/commit/38c00c1fb078ce7599fbce9609e5f089157935d4))


### Code Refactoring

* **card:** make card a passive surface ([4e2942e](https://github.com/rixlhq/rixl-ui/commit/4e2942e6613fd07f35fd9d53a3c7180898d3085a))

## [0.3.0](https://github.com/rixlhq/rixl-ui/compare/@rixl/ui-v0.2.2...@rixl/ui-v0.3.0) (2026-11-17)


### Features

* **collapsible:** DefaultTrigger and DefaultPanel with accordion pattern ([ac6d729](https://github.com/rixlhq/rixl-ui/commit/ac6d7293d96cbeff567697fae36684e22f0a60d1))
* **collapsible:** DefaultTrigger and DefaultPanel with accordion pattern ([c584ec2](https://github.com/rixlhq/rixl-ui/commit/c584ec2404fa0331151f1c4e6fff543c7621ffe7))
* **date-picker:** accept selected and onChange as deprecated Kumo aliases ([de638d5](https://github.com/rixlhq/rixl-ui/commit/de638d5b023b6163e9536645d3e9205b938df4d4))
* **date-picker:** forward locale to the Calendar ([b2a79b1](https://github.com/rixlhq/rixl-ui/commit/b2a79b10d35604b61df737ff79da659290772af1))
* **date-picker:** hide outside days in multi-month views by default ([5c78e69](https://github.com/rixlhq/rixl-ui/commit/5c78e690f4e058243641defe02879a6de78e48c6))
* **date-picker:** unify calendar grid under the date-picker entry ([a77a4b0](https://github.com/rixlhq/rixl-ui/commit/a77a4b0fbf0af0370758c3fca399a7489276e094))
* **dialog:** accept role + disablePointerDismissal on Root ([7667379](https://github.com/rixlhq/rixl-ui/commit/7667379d2b6c16592468019d55c7069248061383))
* **field:** add normalizeFieldError helper and FieldErrorMatch type ([31b4c1b](https://github.com/rixlhq/rixl-ui/commit/31b4c1bd7380562ff4b1380d908290d0a4b3ad47))
* **input-group:** add built-in Field label/description/error props ([00ed7ce](https://github.com/rixlhq/rixl-ui/commit/00ed7ce1cab95e51026939d074fcc10a505f679a))
* **ui:** wire date-picker, field, input-group and pagination subpath exports ([2ffeeae](https://github.com/rixlhq/rixl-ui/commit/2ffeeaead99116e00118bf6f5c88e90c38b8a878))


### Bug Fixes

* **date-picker:** anchor presets popover to the trigger start edge ([d149510](https://github.com/rixlhq/rixl-ui/commit/d1495103cae9b1f6f665998708b2284a370fe427))
* **date-picker:** full month names in caption dropdowns ([f9f5b15](https://github.com/rixlhq/rixl-ui/commit/f9f5b1508e269dddc11278f323b0cb9c7de1f936))
* **date-picker:** group month navigation at the inline end, Kumo-style ([839e4b9](https://github.com/rixlhq/rixl-ui/commit/839e4b96e86a0aca0cb1324598e8c8ff1f79a46b))
* **date-picker:** instant range paint, drop background-color from day transition ([dedec00](https://github.com/rixlhq/rixl-ui/commit/dedec0068262a9cebacb46a84f350e0f0275b718))
* **date-picker:** lock day and weekday cells to fixed cell-size geometry ([2135b07](https://github.com/rixlhq/rixl-ui/commit/2135b073cef000ea25298661e8ffc3ce83068252))
* **date-picker:** native snapshot cross-slide for month navigation ([5c37f29](https://github.com/rixlhq/rixl-ui/commit/5c37f296197fa604cbcccc190df3e799de6365d1))
* **date-picker:** one pill size everywhere, band continuity on cells ([243afa0](https://github.com/rixlhq/rixl-ui/commit/243afa0c3b49cb66c492afa1004287685c823b62))
* **date-picker:** pill-inset day buttons, brighter weekday names over dim outside days ([a9626eb](https://github.com/rixlhq/rixl-ui/commit/a9626eb1a48915a5a9808ed09d056ac601c41ed5))
* **date-picker:** pin caption dropdown widths so month text never jumps ([041da82](https://github.com/rixlhq/rixl-ui/commit/041da82a2c816d363bcd007ee28cf001b38c04e3))
* **date-picker:** show outside days by default, dimmed ([56222c4](https://github.com/rixlhq/rixl-ui/commit/56222c43ca5cbfb8c968525bcd09e10336d91ebc))
* **date-picker:** true cross-slide with correct exit directions and traverse easing ([094e731](https://github.com/rixlhq/rixl-ui/commit/094e7317498b60e2d30b1fc487aff374ab2f4e86))
* **sidebar:** paint desktop edge in sidebar-border token ([72c6b40](https://github.com/rixlhq/rixl-ui/commit/72c6b408ababeac2a182bb5a7087a41bca9ad832))
* **sidebar:** style nav scrollbar in rixl tokens with stable gutter ([89f5518](https://github.com/rixlhq/rixl-ui/commit/89f5518507ebec4a1e55a58afe13551a2692e3dd))
* **slider:** focus hidden input directly in ArrowRight/ArrowLeft browser test ([ce0b95f](https://github.com/rixlhq/rixl-ui/commit/ce0b95f411cc59d9fe0329e0dacc0d8041295ff4))
* **tabs:** indicator press scale on the fast clock, depressed with trigger ([62956f7](https://github.com/rixlhq/rixl-ui/commit/62956f7425db4e73f870bb4137f7bf4c4c3f79ba))
* **tabs:** press depress on triggers; fix(docs): restore breadcrumb separator ([f93d2f9](https://github.com/rixlhq/rixl-ui/commit/f93d2f99ffa620d202fbf41954221389cf156360))
* **tabs:** sync trigger and pill press on the fast clock; fix(docs): breadcrumb separator ([1159656](https://github.com/rixlhq/rixl-ui/commit/11596563e0da82833f15960e55c8e750279075d1))


### Reverts

* **tabs:** remove trigger press and indicator press-sync experiment ([1dc9ef9](https://github.com/rixlhq/rixl-ui/commit/1dc9ef9df62acb507b48073ff5da7335ee3fb272))

## [0.2.2](https://github.com/rixlhq/rixl-ui/compare/@rixl/ui-v0.2.1...@rixl/ui-v0.2.2) (2026-11-17)


### Bug Fixes

* **dialog:** adapt overlays and forms to mobile viewports ([f30001a](https://github.com/rixlhq/rixl-ui/commit/f30001ae7a257f56ebd80e861d7d4e761fafe004))

## [0.2.1](https://github.com/rixlhq/rixl-ui/compare/@rixl/ui-v0.2.0...@rixl/ui-v0.2.1) (2026-11-17)


### Bug Fixes

* **ci:** run React Doctor from package scripts ([3cd7cbc](https://github.com/rixlhq/rixl-ui/commit/3cd7cbce944e77e5cdcab7e400687aadd7b7f20d))
* proper project setup ([e722882](https://github.com/rixlhq/rixl-ui/commit/e722882f886a541063a3cf045933ef3157ee29b2))
* **tooling:** simplify hooks and remove knip ([358315f](https://github.com/rixlhq/rixl-ui/commit/358315feb8294796b02c50127c9ccca9de0e0b7c))

## [0.2.0](https://github.com/rixlhq/rixl-ui/compare/@rixl/ui-v0.1.6...@rixl/ui-v0.2.0) (2026-11-17)


### Features

* **alert,badge:** add success and warning semantic variants ([7ed323a](https://github.com/rixlhq/rixl-ui/commit/7ed323a1784bee6253ddefebdf513fd9f3daa9a6))
* **button:** remove hover jump, add loading state with spinner, and add property tests ([c156974](https://github.com/rixlhq/rixl-ui/commit/c1569743b0ff409f949210562c18f3a74e63cc32))
* **copy-block:** add morphing copy-to-clipboard icon and tooltip confirmation ([96e6a17](https://github.com/rixlhq/rixl-ui/commit/96e6a178b1ac49099f0564833b18cb1758521ca6))
* **tabs:** restore compact trigger heights, add directional panel transitions, and stabilize indicator measurement ([dab166b](https://github.com/rixlhq/rixl-ui/commit/dab166b480afd70e53380bd8ff2a73c35dbe5947))
* **tabs:** smooth travelling indicator glide and add kumo-style horizontal overflow scrolling ([04e62e7](https://github.com/rixlhq/rixl-ui/commit/04e62e706fc3551392b40e454de3ae161b87afe2))
* **tokens:** refine motion curves, WCAG AA danger contrast, dark shadows, and enter/exit keyframes ([00439de](https://github.com/rixlhq/rixl-ui/commit/00439de82d034ab5e59e30574c2a375932dc2b30))
* **ui:** design engineering polish, animation refinement, and component modularization ([7d9f075](https://github.com/rixlhq/rixl-ui/commit/7d9f07509bf0da9c81d2b60a9c149e9bd072303e))


### Bug Fixes

* **button:** ignore inherited names passed as color ([262e03f](https://github.com/rixlhq/rixl-ui/commit/262e03f82338f1626b416988bc16e6b6c497db24))
* **card:** remove hover translation jump and prevent flex/grid text overflow ([30018ea](https://github.com/rixlhq/rixl-ui/commit/30018ea80037039f3b1ccbb92116547c15e7d683))
* **checkbox,radio-group,switch:** use interruptible indicator transitions and prevent color flash on check ([9d1ab97](https://github.com/rixlhq/rixl-ui/commit/9d1ab97601de8c09359bf75a8d8ce991743a0f87))
* **config:** collect browser coverage and keep vp pack building ([4fc2ef7](https://github.com/rixlhq/rixl-ui/commit/4fc2ef76541c110d0b777a31d0a88ad8f53cf984))
* **tokens:** darken light-theme danger to meet WCAG AA contrast ([33acad8](https://github.com/rixlhq/rixl-ui/commit/33acad8f737147800410416b470ec2b073fded5c))
* **ui:** polish avatar object-cover, tabular-nums, sticky table blur, and token transitions ([c881cda](https://github.com/rixlhq/rixl-ui/commit/c881cdaec0e9a4382603f3aa000f0d1a674cb3a4))
* **ui:** polish mobile responsiveness and viewport bounds across overlays and tables ([2dd9958](https://github.com/rixlhq/rixl-ui/commit/2dd99586be6cacb7fd034cc8ebd0ea41ca6a59be))


### Performance Improvements

* **overlays:** use pure interruptible CSS transitions, drawer easing, and tooltip sideOffset/instant hover ([7c6d904](https://github.com/rixlhq/rixl-ui/commit/7c6d904e196d9471e09be4240144bc912c96e011))

## [0.1.6](https://github.com/rixlhq/rixl-ui/compare/@rixl/ui-v0.1.5...@rixl/ui-v0.1.6) (2026-10-26)


### Bug Fixes

* **alert-dialog:** use logical alignment in RTL ([04714b2](https://github.com/rixlhq/rixl-ui/commit/04714b2fc9919886b35dff19efb56ef91413b9e4))
* **calendar:** use logical range edges ([9903d4c](https://github.com/rixlhq/rixl-ui/commit/9903d4c431ac9ae5c3ce22a81e07666f0bc397f3))
* **dialog:** use logical edge alignment ([d2e2da9](https://github.com/rixlhq/rixl-ui/commit/d2e2da9b60ddb414aa1b84d390da77fd4124d8f2))
* **dropdown-menu:** align submenu content logically ([a1be513](https://github.com/rixlhq/rixl-ui/commit/a1be51316687e29e72a877f7c9b9d5a8c3021b15))
* **input-otp:** use logical slot borders ([9f5939f](https://github.com/rixlhq/rixl-ui/commit/9f5939f6acb00a4d0974582a36aa7fe66594aa5e))
* **input:** use logical spacing for icon adornments ([bc28841](https://github.com/rixlhq/rixl-ui/commit/bc288416be8df4ee3b3fa63d58fb00dfcd836e71))
* **select:** use logical item spacing ([42931c5](https://github.com/rixlhq/rixl-ui/commit/42931c5fd734997335085f8d75c27ee4c0cf46ab))
* **sheet:** keep physical sides physical ([54249e4](https://github.com/rixlhq/rixl-ui/commit/54249e4d5b389cda09032438df6b4f995fe106e0))
* **sheet:** use logical edges and RTL transitions ([a29e276](https://github.com/rixlhq/rixl-ui/commit/a29e276b26c5f3cc105f352626a7143347921f3a))
* **sidebar:** align internal layout for RTL ([8c32449](https://github.com/rixlhq/rixl-ui/commit/8c324495da584b5e6f1cfd0fa991b5a70bd79412))
* **table:** use logical alignment for headers and cells ([bb9c004](https://github.com/rixlhq/rixl-ui/commit/bb9c004a7ef16db2fc9974b277ce367961755694))
* **tooltip:** position arrows with logical sides ([9598ec8](https://github.com/rixlhq/rixl-ui/commit/9598ec825a621d6641fe3d7430151d74c6288b33))

## [0.1.5](https://github.com/rixlhq/rixl-ui/compare/@rixl/ui-v0.1.4...@rixl/ui-v0.1.5) (2026-10-22)


### Bug Fixes

* **tabs:** contain mobile overflow and enlarge touch targets ([#40](https://github.com/rixlhq/rixl-ui/issues/40)) ([9cb6d39](https://github.com/rixlhq/rixl-ui/commit/9cb6d39174a881dcad659698e1831239245468b8))

## [0.1.4](https://github.com/rixlhq/rixl-ui/compare/@rixl/ui-v0.1.3...@rixl/ui-v0.1.4) (2026-10-22)


### Features

* **button:** add hover lift and shadow to the shared press physics ([9bcf811](https://github.com/rixlhq/rixl-ui/commit/9bcf8112a882d4e82cb8a03edb2ab5c212f14656))
* **card:** add variants, interactive and selected states, and motion ([7de4d65](https://github.com/rixlhq/rixl-ui/commit/7de4d657be860e29ac8cd61df800e18ff5ea0e08))
* **checkbox:** hover states, animated indicator, and indeterminate ([a2cecfb](https://github.com/rixlhq/rixl-ui/commit/a2cecfb723a7dbef32c4b2d1337d5fb2ec72eab9))
* **dialog:** blurred backdrop, size variants, and refined close button ([70f163b](https://github.com/rixlhq/rixl-ui/commit/70f163b2761529c2af3a113638859ae5db696c02))
* **input:** add sizes, icon slots, hover/read-only states, and motion ([971df57](https://github.com/rixlhq/rixl-ui/commit/971df5735761df974cb3a16a95182d9488312ece))
* **radio-group:** checked border, hover, and animated dot ([ec4a515](https://github.com/rixlhq/rixl-ui/commit/ec4a515874294332f019acc32d06e73e7dd61ca8))
* **select:** trigger hover/open states, chevron rotation, correct option highlight ([a17dd3e](https://github.com/rixlhq/rixl-ui/commit/a17dd3e0c50e98aba859cde1cf0b5ea594383f1e))
* **skeleton:** add shimmer and static animations, reduced-motion safe ([33ad701](https://github.com/rixlhq/rixl-ui/commit/33ad7012cdf610797b248ed14508b90391308526))
* **skeleton:** default to shimmer ([8d7ce68](https://github.com/rixlhq/rixl-ui/commit/8d7ce6839ab459751a8fa442ddd94bd745e60361))
* **switch:** add hover states and tokenized motion ([9c6c6c9](https://github.com/rixlhq/rixl-ui/commit/9c6c6c9965db51574d4606c5a03b1a5298ce100c))
* **table:** opt-in sticky header and container scroll ([02b2b16](https://github.com/rixlhq/rixl-ui/commit/02b2b16e5de7d15c3b609baee86a08ce3024981b))
* **textarea:** add hover and read-only states, tokenized motion ([ec583b0](https://github.com/rixlhq/rixl-ui/commit/ec583b080bb791046f26764074b6a824d939d1c1))


### Bug Fixes

* **dialog:** correct mobile viewport and radio alignment #z90hj350z2 ([def0afa](https://github.com/rixlhq/rixl-ui/commit/def0afa54d49702a22442b61601cbe27ce324ecb))
* **dropdown-menu:** highlight rows via data-highlighted, add motion ([e16bcfa](https://github.com/rixlhq/rixl-ui/commit/e16bcfacbb3caff60f86636e5a2387fb5cdeb52a))
* restore packageManager pin in workspace manifests ([ae4d84a](https://github.com/rixlhq/rixl-ui/commit/ae4d84a11d2429e9add81ac825898b24778382b2))

## [0.1.3](https://github.com/rixlhq/rixl-ui/compare/@rixl/ui-v0.1.2...@rixl/ui-v0.1.3) (2026-09-09)


### Bug Fixes

* **ui:** ship source files in @rixl/ui package ([f2061dc](https://github.com/rixlhq/rixl-ui/commit/f2061dc2217b103f5f4afa2cb91d8a12bcbcd58d))
* **ui:** ship source files in @rixl/ui package ([37e681f](https://github.com/rixlhq/rixl-ui/commit/37e681fed8760b4bea77b9ffe6403af78cabac85))
* update tabs ([f4e3fcb](https://github.com/rixlhq/rixl-ui/commit/f4e3fcb74a1483a190203401c720fe99b8ebb6dd))
* update tabs ([9429be2](https://github.com/rixlhq/rixl-ui/commit/9429be2a4f299d9075a8fc3a976643175dd49a3b))

## [0.1.2](https://github.com/rixlhq/rixl-ui/compare/@rixl/ui-v0.1.1...@rixl/ui-v0.1.2) (2026-08-27)


### Features

* **alert-dialog:** port AlertDialog composition from dashboard ([bb2b4eb](https://github.com/rixlhq/rixl-ui/commit/bb2b4eb77327c6ad77e5e1948cd75ae7ee74349a))
* **alert:** port Alert primitives from dashboard ([017eee3](https://github.com/rixlhq/rixl-ui/commit/017eee303acbb8ae4508be9926fa6d97e97d4541))
* **avatar:** port Avatar primitives from dashboard ([3a35568](https://github.com/rixlhq/rixl-ui/commit/3a35568ecf622ce6ab03c11bdddf9ecfc0261ea1))
* **badge:** port Badge primitive from dashboard ([86e53d3](https://github.com/rixlhq/rixl-ui/commit/86e53d3b0a840b31f0df7b74ffa215f3ad4036c8))
* **breadcrumb:** port Breadcrumb composition from dashboard ([27c2732](https://github.com/rixlhq/rixl-ui/commit/27c2732db02dcc30ac543513619b5255fc30ea2e))
* **checkbox:** port Checkbox primitive from dashboard ([46d07ac](https://github.com/rixlhq/rixl-ui/commit/46d07ac0744e2572c17dda8dca155c5e3ed41270))
* **collapsible:** port Collapsible primitive from dashboard ([aff9e56](https://github.com/rixlhq/rixl-ui/commit/aff9e56f1f82e93efaa9d4f732da5c296d0766f8))
* **content:** port Stack 5 — card, table, calendar, copy-block, empty-state ([8495f54](https://github.com/rixlhq/rixl-ui/commit/8495f549988f4528148a17a9949ce0ba973781fa))
* **dropdown-menu:** port DropdownMenu composition from dashboard ([c3fa9e2](https://github.com/rixlhq/rixl-ui/commit/c3fa9e2ca872bbe771c71bc9a58113a85569612b))
* **input-otp:** port InputOTP composition from dashboard ([b97c420](https://github.com/rixlhq/rixl-ui/commit/b97c4207547b84f6c8edf48ddc22b5cd410e5ebc))
* **input:** port Input primitive from dashboard ([d63ca1c](https://github.com/rixlhq/rixl-ui/commit/d63ca1cd492063bcc91c5b50aa6b36809668bf43))
* **progress:** port Progress primitive from dashboard ([4ddbd48](https://github.com/rixlhq/rixl-ui/commit/4ddbd48746675c15b00cdbb5ede9abfef751f3a8))
* **radio-group:** port RadioGroup primitives from dashboard ([2af50b5](https://github.com/rixlhq/rixl-ui/commit/2af50b5637d2448b4b4daadf910baa9b43993bf5))
* **select:** port Select composition from dashboard ([b416586](https://github.com/rixlhq/rixl-ui/commit/b416586fc5307120028e65a8d2092fdc11267d09))
* **separator:** port Separator primitive from dashboard ([a2cfcda](https://github.com/rixlhq/rixl-ui/commit/a2cfcda8204b6d5723cddce7d3d978074a6ecebe))
* **sheet:** port Sheet composition from dashboard ([38efef8](https://github.com/rixlhq/rixl-ui/commit/38efef82fcad93f20970daf2f193470c20fe00ea))
* **sidebar:** port Sidebar composition from dashboard ([ac7dee7](https://github.com/rixlhq/rixl-ui/commit/ac7dee7dfd317182cb2b76cecb2c2ea5d3480129))
* **skeleton:** port Skeleton primitive from dashboard ([f6b06de](https://github.com/rixlhq/rixl-ui/commit/f6b06ded30e5cab7a509a34b8f2d087a8bde0f79))
* **switch:** port Switch primitive from dashboard ([6ef309d](https://github.com/rixlhq/rixl-ui/commit/6ef309ded0be34b608d0f127b71f95104330d409))
* **tabs:** port Tabs primitive from dashboard ([2982e1e](https://github.com/rixlhq/rixl-ui/commit/2982e1e19107c95535e98b553788e5f64bb16c0a))
* **textarea:** port Textarea primitive from dashboard ([8afc7e8](https://github.com/rixlhq/rixl-ui/commit/8afc7e852390f7a2364992efa69d8c8a9089c71d))
* **toaster:** port Toaster from dashboard ([5c1fa74](https://github.com/rixlhq/rixl-ui/commit/5c1fa7404d6cf4d2eac369a26eb376fbb0e85b39))
* **toaster:** port Toaster from dashboard ([a5bfe5f](https://github.com/rixlhq/rixl-ui/commit/a5bfe5f6fa0eddc47bb4215e974b11b0eff82da1))
* **tooltip:** port Tooltip composition from dashboard ([69bc18e](https://github.com/rixlhq/rixl-ui/commit/69bc18ee7f5db84ba5291732f43c5e04386c8b69))


### Bug Fixes

* **playground:** fix playground call ([0ceaca7](https://github.com/rixlhq/rixl-ui/commit/0ceaca772238a0bed2c0fd93428dc575b314604d))
* **toaster:** re-export sonner toast to expose promise and migrate showcase ([53d3850](https://github.com/rixlhq/rixl-ui/commit/53d38502b6316d0ce2b7708b1d06e6839cdaf3e0))
* **ui:** type clean for button ref and sidebar tooltip render ([ba8e4a2](https://github.com/rixlhq/rixl-ui/commit/ba8e4a25a5839759e687889e6919a54cf0d57dfa))

## [0.1.1](https://github.com/rixlhq/rixl-ui/compare/@rixl/ui-v0.1.0...@rixl/ui-v0.1.1) (2026-08-02)


### Bug Fixes

* test button style ([73a9ae5](https://github.com/rixlhq/rixl-ui/commit/73a9ae5c7d6afb97e6fb3e4a689dbf96ba160953))
* test button style ([9467f32](https://github.com/rixlhq/rixl-ui/commit/9467f32077a2aa8976d12d04119d5e8cddc56fa9))

## 0.1.0 (2026-08-02)


### Features

* project scaffold ([ca2de84](https://github.com/rixlhq/rixl-ui/commit/ca2de84040523abb0ec8ac7affab7c67cc07aa13))


### Miscellaneous Chores

* **release:** reset manifest and force first release to 0.1.0 ([9bfedb3](https://github.com/rixlhq/rixl-ui/commit/9bfedb317156b087dc000cc03c2a970bca873c28))
