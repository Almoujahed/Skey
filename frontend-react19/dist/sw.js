/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "registerSW.js",
    "revision": "1872c500de691dce40960bb85481de07"
  }, {
    "url": "index.html",
    "revision": "ab5f64cb7021de5a00e76efd46010e40"
  }, {
    "url": "icon-512x512.png",
    "revision": "926e3cea12e474add8a44a03bcc2bab7"
  }, {
    "url": "icon-192x192.png",
    "revision": "1a7a374298294fa6d8e6681c4d84ad1d"
  }, {
    "url": "favicon.svg",
    "revision": "153b1ec8fd80348cb2879593c204642b"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "51877e45bbe223dfb23ee1a989ee5971"
  }, {
    "url": "assets/WishlistPage-C3xAM4wf.js",
    "revision": null
  }, {
    "url": "assets/WarehousesPage-BkEj-qa_.js",
    "revision": null
  }, {
    "url": "assets/vendor-BNbdqvtP.js",
    "revision": null
  }, {
    "url": "assets/utils-DGYRoTNB.js",
    "revision": null
  }, {
    "url": "assets/useOrders-iSkWqa5k.js",
    "revision": null
  }, {
    "url": "assets/useAdminOrders-AXLSd4sL.js",
    "revision": null
  }, {
    "url": "assets/useAdminCategories-C9_zBVS6.js",
    "revision": null
  }, {
    "url": "assets/ui-CMq8Xra8.js",
    "revision": null
  }, {
    "url": "assets/SupportPage-DI_4H2Oi.js",
    "revision": null
  }, {
    "url": "assets/SettingsPage-Dj-6hnT5.js",
    "revision": null
  }, {
    "url": "assets/RolesPage-Chqr8xgf.js",
    "revision": null
  }, {
    "url": "assets/ReportsPage-CL6fGL-j.js",
    "revision": null
  }, {
    "url": "assets/RegisterPage-BOrBNFGy.js",
    "revision": null
  }, {
    "url": "assets/query-DG6P6wnP.js",
    "revision": null
  }, {
    "url": "assets/ProfilePage-1Vq2Gz-1.js",
    "revision": null
  }, {
    "url": "assets/ProductsPage-DqNRHs-7.js",
    "revision": null
  }, {
    "url": "assets/ProductPage-BUCDNbQN.js",
    "revision": null
  }, {
    "url": "assets/ProductImage-1BuASld5.js",
    "revision": null
  }, {
    "url": "assets/ProductDetailPage-CDdha7bU.js",
    "revision": null
  }, {
    "url": "assets/PaymentsPage-BaU_f514.js",
    "revision": null
  }, {
    "url": "assets/OrderTrackingPage-DeciH71t.js",
    "revision": null
  }, {
    "url": "assets/orderStorage-DuTGFW6O.js",
    "revision": null
  }, {
    "url": "assets/OrdersPage-CfFEvx2x.js",
    "revision": null
  }, {
    "url": "assets/OrdersPage-Bs_aB3n-.js",
    "revision": null
  }, {
    "url": "assets/OrderDetailPage-Jmvl-RDJ.js",
    "revision": null
  }, {
    "url": "assets/OffersPage-hDBRVipp.js",
    "revision": null
  }, {
    "url": "assets/NotificationsPage-CdT0m-yj.js",
    "revision": null
  }, {
    "url": "assets/NotificationsPage-B0xwPYOa.js",
    "revision": null
  }, {
    "url": "assets/NotFoundPage-NkwSmqpP.js",
    "revision": null
  }, {
    "url": "assets/MembershipPage-CWsbwg36.js",
    "revision": null
  }, {
    "url": "assets/MarketingPage-C4m0uohf.js",
    "revision": null
  }, {
    "url": "assets/LoginPage-DkaI9k5X.js",
    "revision": null
  }, {
    "url": "assets/InventoryPage-D1wuZMl4.js",
    "revision": null
  }, {
    "url": "assets/index-CNy7h4b3.css",
    "revision": null
  }, {
    "url": "assets/index-BzDtVKB-.js",
    "revision": null
  }, {
    "url": "assets/HomePage-yt3Um1Fg.js",
    "revision": null
  }, {
    "url": "assets/form-DA4NPaob.js",
    "revision": null
  }, {
    "url": "assets/EmployeesPage-DqOXJQVu.js",
    "revision": null
  }, {
    "url": "assets/DeliveryPartnersPage-CvcCeM4C.js",
    "revision": null
  }, {
    "url": "assets/DashboardPage-DghbYPUx.js",
    "revision": null
  }, {
    "url": "assets/CustomersPage-DFLCurRx.js",
    "revision": null
  }, {
    "url": "assets/CouponsPage-C7mk13hT.js",
    "revision": null
  }, {
    "url": "assets/clsx-B-dksMZM.js",
    "revision": null
  }, {
    "url": "assets/CheckoutPage-CclxVJhP.js",
    "revision": null
  }, {
    "url": "assets/CategoriesPage-CDxqFEjv.js",
    "revision": null
  }, {
    "url": "assets/CartPage-DSI53BFe.js",
    "revision": null
  }, {
    "url": "assets/AreaChart-BIVBzkeB.js",
    "revision": null
  }, {
    "url": "assets/appFallback-DMCxZ9VT.js",
    "revision": null
  }, {
    "url": "assets/AdminPortalPage-LyVbmc9N.js",
    "revision": null
  }, {
    "url": "assets/AdminLayout-Xo0eNy75.js",
    "revision": null
  }, {
    "url": "assets/AddressesPage-CXZaD2zF.js",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "51877e45bbe223dfb23ee1a989ee5971"
  }, {
    "url": "favicon.svg",
    "revision": "153b1ec8fd80348cb2879593c204642b"
  }, {
    "url": "icon-192x192.png",
    "revision": "1a7a374298294fa6d8e6681c4d84ad1d"
  }, {
    "url": "icon-512x512.png",
    "revision": "926e3cea12e474add8a44a03bcc2bab7"
  }, {
    "url": "manifest.webmanifest",
    "revision": "8784d2492a2128e573986b8de7f888ca"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
  workbox.registerRoute(/^https:\/\/images\.unsplash\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "unsplash-images",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 100,
      maxAgeSeconds: 2592000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    })]
  }), 'GET');

}));
