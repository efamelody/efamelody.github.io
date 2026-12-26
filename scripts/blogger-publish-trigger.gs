/**
 * Blogger -> GitHub Actions rebuild trigger (Google Apps Script).
 *
 * Blogger has no native publish webhook, so this script polls the Blogger
 * API on a time-driven trigger and fires a `repository_dispatch` event when
 * the newest post changes. The deploy workflow listens for `blogger-publish`.
 *
 * Setup (once):
 *   1. Open https://script.google.com and create a new project.
 *   2. Paste this file into Code.gs.
 *   3. Project Settings -> Script properties, add:
 *        BLOGGER_API_KEY   = your Blogger API v3 key
 *        BLOGGER_BLOG_ID   = your numeric Blogger blog ID
 *        GITHUB_TOKEN      = fine-grained GitHub PAT with "Contents: write"
 *                            (classic PAT: "repo" / "public_repo" scope)
 *        GITHUB_REPO       = efamelody/efamelody.github.io (optional)
 *   4. Run `installTrigger` once and approve the permissions prompt.
 *   5. Run `onBloggerCheck` once to store the baseline post signature.
 *
 * New or edited posts trigger a rebuild within ~5 minutes.
 */

function onBloggerCheck() {
  var props = PropertiesService.getScriptProperties();
  var apiKey = props.getProperty('BLOGGER_API_KEY');
  var blogId = props.getProperty('BLOGGER_BLOG_ID');
  var token = props.getProperty('GITHUB_TOKEN');
  var repo = props.getProperty('GITHUB_REPO') || 'efamelody/efamelody.github.io';

  if (!apiKey || !blogId || !token) {
    throw new Error('Set BLOGGER_API_KEY, BLOGGER_BLOG_ID and GITHUB_TOKEN in Script properties.');
  }

  var url = 'https://www.googleapis.com/blogger/v3/blogs/' +
    encodeURIComponent(blogId) +
    '/posts?maxResults=1&fetchBodies=false&key=' +
    encodeURIComponent(apiKey);
  var response = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  if (response.getResponseCode() !== 200) {
    throw new Error('Blogger API request failed: ' + response.getResponseCode() + ' ' + response.getContentText());
  }

  var data = JSON.parse(response.getContentText());
  var latest = data.items && data.items[0];
  var signature = latest ? latest.id + ':' + (latest.updated || latest.published) : 'empty';

  var key = 'LAST_POST_SIGNATURE';
  var previous = props.getProperty(key);
  if (previous === signature) return;

  var dispatch = UrlFetchApp.fetch(
    'https://api.github.com/repos/' + repo + '/dispatches',
    {
      method: 'post',
      contentType: 'application/json',
      headers: {
        Authorization: 'Bearer ' + token,
        Accept: 'application/vnd.github+json',
      },
      payload: JSON.stringify({ event_type: 'blogger-publish' }),
      muteHttpExceptions: true,
    },
  );

  if (dispatch.getResponseCode() !== 204) {
    throw new Error('GitHub dispatch failed: ' + dispatch.getResponseCode() + ' ' + dispatch.getContentText());
  }

  props.setProperty(key, signature);
}

function installTrigger() {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i += 1) {
    if (triggers[i].getHandlerFunction() === 'onBloggerCheck') {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }
  ScriptApp.newTrigger('onBloggerCheck').timeBased().everyMinutes(5).create();
}
