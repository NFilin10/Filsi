import {hasLocale} from "next-intl";
import {getRequestConfig} from "next-intl/server";
import et from "@/messages/et.json";
import en from "@/messages/en.json";
import {routing} from "./routing";

const messages = {et, en};

export default getRequestConfig(async ({requestLocale}) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  return {locale, messages: messages[locale], timeZone: "Europe/Tallinn"};
});
