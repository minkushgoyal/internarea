import { useLanguage } from "@/context/LanguageContext";
import { translations } from "@/i18n/translations";
import { useEffect, useMemo } from "react";

const textNodeOriginals = new WeakMap<Text, string>();
const ignoredTags = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA"]);
const translatedAttributes = ["placeholder", "aria-label", "alt", "title"];

const normalize = (value: string) => value.replace(/\s+/g, " ").trim();

const createReverseDictionary = () => {
  const reverse = new Map<string, string>();

  Object.values(translations).forEach((dictionary) => {
    Object.entries(dictionary).forEach(([key, value]) => {
      reverse.set(normalize(key), key);
      reverse.set(normalize(value), key);
    });
  });

  return reverse;
};

const translateDynamicText = (
  text: string,
  translate: (key: string) => string
) => {
  const trimmed = normalize(text);

  const jobsFound = trimmed.match(/^(\d+)\s+Jobs found$/);
  if (jobsFound) return `${jobsFound[1]} ${translate("Jobs found")}`;

  const internshipsFound = trimmed.match(/^(\d+)\s+Internships found$/);
  if (internshipsFound) {
    return `${internshipsFound[1]} ${translate("Internships found")}`;
  }

  const friends = trimmed.match(/^(\d+)\s+friends$/);
  if (friends) return `${friends[1]} ${translate("friends")}`;

  const applications = trimmed.match(/^(\d+)\s+Applications$/);
  if (applications) return `${applications[1]} ${translate("Applications")}`;

  const postedOn = trimmed.match(/^Posted on\s+(.+)$/);
  if (postedOn) return `${translate("Posted on")} ${postedOn[1]}`;

  return "";
};

const translateText = (
  original: string,
  reverseDictionary: Map<string, string>,
  translate: (key: string) => string
) => {
  const leadingWhitespace = original.match(/^\s*/)?.[0] || "";
  const trailingWhitespace = original.match(/\s*$/)?.[0] || "";
  const normalizedOriginal = normalize(original);

  if (!normalizedOriginal) return original;

  const dynamicTranslation = translateDynamicText(normalizedOriginal, translate);
  if (dynamicTranslation) {
    return `${leadingWhitespace}${dynamicTranslation}${trailingWhitespace}`;
  }

  const key = reverseDictionary.get(normalizedOriginal) || normalizedOriginal;
  const translated = translate(key);

  return `${leadingWhitespace}${translated}${trailingWhitespace}`;
};

const translateNodeTree = (
  root: ParentNode,
  reverseDictionary: Map<string, string>,
  translate: (key: string) => string
) => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent || ignoredTags.has(parent.tagName)) {
        return NodeFilter.FILTER_REJECT;
      }

      return normalize(node.nodeValue || "")
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_REJECT;
    },
  });

  const textNodes: Text[] = [];
  let currentNode = walker.nextNode();
  while (currentNode) {
    textNodes.push(currentNode as Text);
    currentNode = walker.nextNode();
  }

  textNodes.forEach((node) => {
    const original = textNodeOriginals.get(node) || node.nodeValue || "";
    textNodeOriginals.set(node, original);
    node.nodeValue = translateText(original, reverseDictionary, translate);
  });

  const elements = Array.from(
    root instanceof Element ? [root, ...Array.from(root.querySelectorAll("*"))] : root.querySelectorAll("*")
  );

  elements.forEach((element) => {
    translatedAttributes.forEach((attribute) => {
      const value = element.getAttribute(attribute);
      if (!value) return;

      const originalAttribute = `data-i18n-original-${attribute}`;
      const original = element.getAttribute(originalAttribute) || value;
      const translated = translateText(original, reverseDictionary, translate);
      element.setAttribute(originalAttribute, original);
      if (value !== translated) {
        element.setAttribute(attribute, translated);
      }
    });
  });
};

const GlobalTranslator = () => {
  const { language, t } = useLanguage();
  const reverseDictionary = useMemo(() => createReverseDictionary(), []);

  useEffect(() => {
    if (typeof document === "undefined") return;

    const translatePage = () => {
      translateNodeTree(document.body, reverseDictionary, t);
    };

    translatePage();

    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.TEXT_NODE) {
            const textNode = node as Text;
            const original = textNode.nodeValue || "";
            textNodeOriginals.set(textNode, original);
            textNode.nodeValue = translateText(original, reverseDictionary, t);
          }

          if (node.nodeType === Node.ELEMENT_NODE) {
            translateNodeTree(node as Element, reverseDictionary, t);
          }
        });

        if (
          mutation.type === "attributes" &&
          mutation.target.nodeType === Node.ELEMENT_NODE
        ) {
          translateNodeTree(mutation.target as Element, reverseDictionary, t);
        }
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: translatedAttributes,
    });

    return () => observer.disconnect();
  }, [language, reverseDictionary, t]);

  return null;
};

export default GlobalTranslator;
