// Where the subscribe forms send an email address. A plain form POST to the
// email provider, with no script on the page: the provider adds the reader,
// sends the confirmation email (double opt-in) and shows its own "check your
// inbox" page, in a new tab so the reader keeps their place.
//
// TODO before merging: no provider is chosen yet. Buttondown's embed endpoint
// is https://buttondown.com/api/emails/embed-subscribe/<username> with the
// field `email`; Kit's is https://app.kit.com/forms/<form-id>/subscriptions
// with `email_address`.
export const newsletter = {
  action: "https://buttondown.com/api/emails/embed-subscribe/USERNAME",
  field: "email",
}
