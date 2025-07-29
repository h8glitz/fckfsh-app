--
-- PostgreSQL database dump
--

-- Dumped from database version 17.5
-- Dumped by pg_dump version 17.5

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: enum_BrandInvites_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_BrandInvites_status" AS ENUM (
    'pending',
    'accepted',
    'rejected'
);


ALTER TYPE public."enum_BrandInvites_status" OWNER TO postgres;

--
-- Name: enum_BrandMembers_role; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_BrandMembers_role" AS ENUM (
    'руководитель',
    'креативный директор',
    'дизайнер',
    'менеджер',
    'admin',
    'member'
);


ALTER TYPE public."enum_BrandMembers_role" OWNER TO postgres;

--
-- Name: enum_Exchanges_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_Exchanges_status" AS ENUM (
    'active',
    'sold',
    'cancelled'
);


ALTER TYPE public."enum_Exchanges_status" OWNER TO postgres;

--
-- Name: enum_Friends_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_Friends_status" AS ENUM (
    'pending',
    'accepted',
    'rejected',
    'blocked'
);


ALTER TYPE public."enum_Friends_status" OWNER TO postgres;

--
-- Name: enum_GameParticipants_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_GameParticipants_status" AS ENUM (
    'registered',
    'playing',
    'completed'
);


ALTER TYPE public."enum_GameParticipants_status" OWNER TO postgres;

--
-- Name: enum_Games_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_Games_status" AS ENUM (
    'upcoming',
    'live',
    'completed'
);


ALTER TYPE public."enum_Games_status" OWNER TO postgres;

--
-- Name: enum_Games_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_Games_type" AS ENUM (
    'match',
    'minigame',
    'tournament'
);


ALTER TYPE public."enum_Games_type" OWNER TO postgres;

--
-- Name: enum_ItemHistories_action; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_ItemHistories_action" AS ENUM (
    'acquire',
    'equip',
    'unequip',
    'trade',
    'sell',
    'buy',
    'use',
    'delete'
);


ALTER TYPE public."enum_ItemHistories_action" OWNER TO postgres;

--
-- Name: enum_Items_rarity; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_Items_rarity" AS ENUM (
    'common',
    'rare',
    'epic',
    'legendary',
    'mythic'
);


ALTER TYPE public."enum_Items_rarity" OWNER TO postgres;

--
-- Name: enum_Items_shopPriceType; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_Items_shopPriceType" AS ENUM (
    'coins',
    'donate_coins'
);


ALTER TYPE public."enum_Items_shopPriceType" OWNER TO postgres;

--
-- Name: enum_Items_slot; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_Items_slot" AS ENUM (
    'head',
    'face',
    'neck',
    'chest',
    'back',
    'arms',
    'hands',
    'waist',
    'legs',
    'feet',
    'full',
    'none'
);


ALTER TYPE public."enum_Items_slot" OWNER TO postgres;

--
-- Name: enum_Items_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_Items_type" AS ENUM (
    'clothing',
    'accessory',
    'consumable',
    'avatar'
);


ALTER TYPE public."enum_Items_type" OWNER TO postgres;

--
-- Name: enum_Packs_rarity; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_Packs_rarity" AS ENUM (
    'common',
    'rare',
    'epic',
    'legendary'
);


ALTER TYPE public."enum_Packs_rarity" OWNER TO postgres;

--
-- Name: enum_Referrals_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_Referrals_status" AS ENUM (
    'active',
    'inactive',
    'blocked'
);


ALTER TYPE public."enum_Referrals_status" OWNER TO postgres;

--
-- Name: enum_Shops_priceType; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_Shops_priceType" AS ENUM (
    'coins',
    'donate_coins'
);


ALTER TYPE public."enum_Shops_priceType" OWNER TO postgres;

--
-- Name: enum_ShowParticipations_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_ShowParticipations_status" AS ENUM (
    'active',
    'completed',
    'failed',
    'abandoned'
);


ALTER TYPE public."enum_ShowParticipations_status" OWNER TO postgres;

--
-- Name: enum_ShowStages_captchaType; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_ShowStages_captchaType" AS ENUM (
    'button_color',
    'math',
    'image_select'
);


ALTER TYPE public."enum_ShowStages_captchaType" OWNER TO postgres;

--
-- Name: enum_Trades_status; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_Trades_status" AS ENUM (
    'pending',
    'accepted',
    'rejected',
    'cancelled',
    'completed'
);


ALTER TYPE public."enum_Trades_status" OWNER TO postgres;

--
-- Name: enum_Transactions_type; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_Transactions_type" AS ENUM (
    'purchase',
    'sale',
    'reward',
    'transfer',
    'show_reward',
    'referral_bonus',
    'sapphire_purchase',
    'game_reward',
    'donate_coins_purchase'
);


ALTER TYPE public."enum_Transactions_type" OWNER TO postgres;

--
-- Name: enum_Users_role; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."enum_Users_role" AS ENUM (
    'admin',
    'moderator',
    'editor',
    'user'
);


ALTER TYPE public."enum_Users_role" OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: BrandInvites; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."BrandInvites" (
    id integer NOT NULL,
    "brandId" integer NOT NULL,
    "userId" integer NOT NULL,
    "inviterId" integer NOT NULL,
    status public."enum_BrandInvites_status" DEFAULT 'pending'::public."enum_BrandInvites_status",
    message text,
    "createdAt" timestamp with time zone,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public."BrandInvites" OWNER TO postgres;

--
-- Name: BrandInvites_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."BrandInvites_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."BrandInvites_id_seq" OWNER TO postgres;

--
-- Name: BrandInvites_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."BrandInvites_id_seq" OWNED BY public."BrandInvites".id;


--
-- Name: BrandMembers; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."BrandMembers" (
    id integer NOT NULL,
    "userId" integer NOT NULL,
    "brandId" integer NOT NULL,
    role public."enum_BrandMembers_role" DEFAULT 'member'::public."enum_BrandMembers_role",
    "joinedAt" timestamp with time zone,
    contribution integer DEFAULT 0,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public."BrandMembers" OWNER TO postgres;

--
-- Name: BrandMembers_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."BrandMembers_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."BrandMembers_id_seq" OWNER TO postgres;

--
-- Name: BrandMembers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."BrandMembers_id_seq" OWNED BY public."BrandMembers".id;


--
-- Name: Brands; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Brands" (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    logo character varying(255) DEFAULT '/logos/default.png'::character varying,
    "creatorId" integer NOT NULL,
    "membersCount" integer DEFAULT 1,
    rating double precision DEFAULT '0'::double precision,
    level integer DEFAULT 1,
    experience integer DEFAULT 0,
    coins integer DEFAULT 0,
    reputation integer DEFAULT 0,
    profitability integer DEFAULT 0,
    innovation integer DEFAULT 0,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public."Brands" OWNER TO postgres;

--
-- Name: Brands_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."Brands_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."Brands_id_seq" OWNER TO postgres;

--
-- Name: Brands_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."Brands_id_seq" OWNED BY public."Brands".id;


--
-- Name: Comments; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Comments" (
    id integer NOT NULL,
    "newsId" integer NOT NULL,
    "userId" integer NOT NULL,
    content text NOT NULL,
    "parentId" integer,
    "createdAt" timestamp with time zone,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public."Comments" OWNER TO postgres;

--
-- Name: Comments_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."Comments_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."Comments_id_seq" OWNER TO postgres;

--
-- Name: Comments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."Comments_id_seq" OWNED BY public."Comments".id;


--
-- Name: Exchanges; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Exchanges" (
    id integer NOT NULL,
    "itemId" integer NOT NULL,
    "sellerId" integer NOT NULL,
    price integer NOT NULL,
    quantity integer DEFAULT 1,
    status public."enum_Exchanges_status" DEFAULT 'active'::public."enum_Exchanges_status",
    "createdAt" timestamp with time zone,
    "expiresAt" timestamp with time zone,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public."Exchanges" OWNER TO postgres;

--
-- Name: Exchanges_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."Exchanges_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."Exchanges_id_seq" OWNER TO postgres;

--
-- Name: Exchanges_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."Exchanges_id_seq" OWNED BY public."Exchanges".id;


--
-- Name: ItemHistories; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."ItemHistories" (
    id integer NOT NULL,
    "itemId" integer NOT NULL,
    "userId" integer NOT NULL,
    action public."enum_ItemHistories_action" NOT NULL,
    details text,
    quantity integer DEFAULT 1,
    "relatedUserId" integer,
    "relatedItemId" integer,
    "transactionId" integer,
    "createdAt" timestamp with time zone,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public."ItemHistories" OWNER TO postgres;

--
-- Name: ItemHistories_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."ItemHistories_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."ItemHistories_id_seq" OWNER TO postgres;

--
-- Name: ItemHistories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."ItemHistories_id_seq" OWNED BY public."ItemHistories".id;


--
-- Name: Items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Items" (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    image character varying(255),
    model3d character varying(255),
    type public."enum_Items_type" NOT NULL,
    slot public."enum_Items_slot" DEFAULT 'none'::public."enum_Items_slot",
    rarity character varying(255) DEFAULT 'common'::public."enum_Items_rarity",
    price integer DEFAULT 0,
    "isAvailableInShop" boolean DEFAULT false,
    "isLimited" boolean DEFAULT false,
    "totalAvailable" integer,
    "remainingStock" integer,
    stats json DEFAULT '{}'::json,
    "releaseDate" timestamp with time zone,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL,
    "shopPriceType" public."enum_Items_shopPriceType" DEFAULT 'coins'::public."enum_Items_shopPriceType",
    "lastShopUpdate" timestamp with time zone,
    CONSTRAINT "Items_name_length_check" CHECK (((length((name)::text) > 0) AND (length((name)::text) <= 255)))
);


ALTER TABLE public."Items" OWNER TO postgres;

--
-- Name: Items_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."Items_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."Items_id_seq" OWNER TO postgres;

--
-- Name: Items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."Items_id_seq" OWNED BY public."Items".id;


--
-- Name: News; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."News" (
    id integer NOT NULL,
    title character varying(255) NOT NULL,
    content text NOT NULL,
    image character varying(255),
    "createdBy" integer,
    "brandId" integer,
    "publicationDate" timestamp with time zone,
    category character varying(255),
    views integer DEFAULT 0,
    likes integer DEFAULT 0,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL,
    source character varying(255),
    "sourceUrl" character varying(255)
);


ALTER TABLE public."News" OWNER TO postgres;

--
-- Name: COLUMN "News"."publicationDate"; Type: COMMENT; Schema: public; Owner: postgres
--

COMMENT ON COLUMN public."News"."publicationDate" IS 'Дата публикации новости. Может быть отложена на будущее';


--
-- Name: NewsLikes; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."NewsLikes" (
    "newsId" integer NOT NULL,
    "userId" integer NOT NULL,
    "createdAt" timestamp with time zone
);


ALTER TABLE public."NewsLikes" OWNER TO postgres;

--
-- Name: NewsNoApproves; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."NewsNoApproves" (
    id integer NOT NULL,
    title character varying(255) NOT NULL,
    content text NOT NULL,
    image character varying(255),
    source character varying(255),
    "sourceUrl" character varying(255),
    category character varying(255),
    "createdBy" integer,
    "brandId" integer,
    "importanceLevel" integer DEFAULT 0,
    "moderationNote" text,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL,
    status character varying(255) DEFAULT 'pending'::character varying,
    "rejectionReason" text,
    "moderatedBy" integer,
    "moderatedAt" timestamp with time zone
);


ALTER TABLE public."NewsNoApproves" OWNER TO postgres;

--
-- Name: NewsNoApproves_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."NewsNoApproves_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."NewsNoApproves_id_seq" OWNER TO postgres;

--
-- Name: NewsNoApproves_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."NewsNoApproves_id_seq" OWNED BY public."NewsNoApproves".id;


--
-- Name: NewsViews; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."NewsViews" (
    id integer NOT NULL,
    "newsId" integer NOT NULL,
    "userId" integer,
    "ipAddress" character varying(255) NOT NULL,
    "viewedAt" timestamp with time zone NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public."NewsViews" OWNER TO postgres;

--
-- Name: NewsViews_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."NewsViews_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."NewsViews_id_seq" OWNER TO postgres;

--
-- Name: NewsViews_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."NewsViews_id_seq" OWNED BY public."NewsViews".id;


--
-- Name: News_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."News_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."News_id_seq" OWNER TO postgres;

--
-- Name: News_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."News_id_seq" OWNED BY public."News".id;


--
-- Name: Referrals; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Referrals" (
    id integer NOT NULL,
    "referrerId" integer NOT NULL,
    "referredUserId" integer NOT NULL,
    status public."enum_Referrals_status" DEFAULT 'active'::public."enum_Referrals_status" NOT NULL,
    "totalEarnings" integer DEFAULT 0 NOT NULL,
    "lastPayoutDate" timestamp with time zone,
    "createdAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."Referrals" OWNER TO postgres;

--
-- Name: Referrals_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."Referrals_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."Referrals_id_seq" OWNER TO postgres;

--
-- Name: Referrals_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."Referrals_id_seq" OWNED BY public."Referrals".id;


--
-- Name: SequelizeMeta; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."SequelizeMeta" (
    name character varying(255) NOT NULL
);


ALTER TABLE public."SequelizeMeta" OWNER TO postgres;

--
-- Name: Shop; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Shop" (
    id integer NOT NULL,
    "itemId" integer NOT NULL,
    "priceType" public."enum_Shops_priceType" DEFAULT 'coins'::public."enum_Shops_priceType" NOT NULL,
    price integer DEFAULT 0 NOT NULL,
    "isActive" boolean DEFAULT true,
    "addedAt" timestamp with time zone,
    "lastUpdated" timestamp with time zone,
    "sortOrder" integer DEFAULT 0,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public."Shop" OWNER TO postgres;

--
-- Name: Shops_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."Shops_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."Shops_id_seq" OWNER TO postgres;

--
-- Name: Shops_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."Shops_id_seq" OWNED BY public."Shop".id;


--
-- Name: ShowParticipations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."ShowParticipations" (
    id integer NOT NULL,
    "userId" integer NOT NULL,
    "showId" integer NOT NULL,
    "currentStage" integer DEFAULT 1,
    status public."enum_ShowParticipations_status" DEFAULT 'active'::public."enum_ShowParticipations_status",
    "stageStartTime" timestamp with time zone,
    "stageEndTime" timestamp with time zone,
    "completedStages" json DEFAULT '"[]"'::json,
    "totalTimeSpent" integer DEFAULT 0,
    "rewardClaimed" boolean DEFAULT false,
    "lastActivityTime" timestamp with time zone DEFAULT CURRENT_TIMESTAMP,
    "attemptsCount" integer DEFAULT 1,
    "createdAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."ShowParticipations" OWNER TO postgres;

--
-- Name: ShowParticipations_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."ShowParticipations_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."ShowParticipations_id_seq" OWNER TO postgres;

--
-- Name: ShowParticipations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."ShowParticipations_id_seq" OWNED BY public."ShowParticipations".id;


--
-- Name: ShowStages; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."ShowStages" (
    id integer NOT NULL,
    "showId" integer NOT NULL,
    "stageNumber" integer NOT NULL,
    title character varying(255) NOT NULL,
    description text,
    "hasCaptcha" boolean DEFAULT false,
    "captchaType" public."enum_ShowStages_captchaType" DEFAULT 'button_color'::public."enum_ShowStages_captchaType",
    "timeMinutes" integer DEFAULT 3,
    "waitTimeMinutes" integer DEFAULT 1,
    "createdAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."ShowStages" OWNER TO postgres;

--
-- Name: ShowStages_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."ShowStages_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."ShowStages_id_seq" OWNER TO postgres;

--
-- Name: ShowStages_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."ShowStages_id_seq" OWNED BY public."ShowStages".id;


--
-- Name: Shows; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Shows" (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    brand character varying(255) NOT NULL,
    description character varying(255) NOT NULL,
    "requiredLevel" integer DEFAULT 1 NOT NULL,
    "totalStages" integer DEFAULT 5 NOT NULL,
    "stageTimeMinutes" integer DEFAULT 3 NOT NULL,
    "waitTimeMinutes" integer DEFAULT 1 NOT NULL,
    "rewardCoins" integer DEFAULT 0 NOT NULL,
    "backgroundImage" character varying(255),
    "brandIcon" character varying(255),
    "isActive" boolean DEFAULT true,
    "maxAttemptsPerStage" integer DEFAULT 3,
    "cooldownHours" integer DEFAULT 24,
    "createdAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."Shows" OWNER TO postgres;

--
-- Name: Shows_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."Shows_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."Shows_id_seq" OWNER TO postgres;

--
-- Name: Shows_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."Shows_id_seq" OWNED BY public."Shows".id;


--
-- Name: TradeItems; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."TradeItems" (
    id integer NOT NULL,
    "tradeId" integer NOT NULL,
    "userItemId" integer NOT NULL,
    "userId" integer NOT NULL,
    quantity integer DEFAULT 1,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public."TradeItems" OWNER TO postgres;

--
-- Name: TradeItems_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."TradeItems_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."TradeItems_id_seq" OWNER TO postgres;

--
-- Name: TradeItems_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."TradeItems_id_seq" OWNED BY public."TradeItems".id;


--
-- Name: Trades; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Trades" (
    id integer NOT NULL,
    "initiatorId" integer NOT NULL,
    "receiverId" integer NOT NULL,
    status public."enum_Trades_status" DEFAULT 'pending'::public."enum_Trades_status",
    message text,
    "createdAt" timestamp with time zone,
    "updatedAt" timestamp with time zone,
    "completedAt" timestamp with time zone
);


ALTER TABLE public."Trades" OWNER TO postgres;

--
-- Name: Trades_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."Trades_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."Trades_id_seq" OWNER TO postgres;

--
-- Name: Trades_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."Trades_id_seq" OWNED BY public."Trades".id;


--
-- Name: Transactions; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Transactions" (
    id integer NOT NULL,
    "userId" integer NOT NULL,
    type public."enum_Transactions_type" NOT NULL,
    amount integer NOT NULL,
    description text,
    "itemId" integer,
    "targetUserId" integer,
    "brandId" integer,
    "gameId" integer,
    "createdAt" timestamp with time zone,
    "updatedAt" timestamp with time zone NOT NULL,
    "telegramPaymentChargeId" character varying(255),
    "invoicePayload" character varying(255)
);


ALTER TABLE public."Transactions" OWNER TO postgres;

--
-- Name: Transactions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."Transactions_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."Transactions_id_seq" OWNER TO postgres;

--
-- Name: Transactions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."Transactions_id_seq" OWNED BY public."Transactions".id;


--
-- Name: UserItems; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."UserItems" (
    id integer NOT NULL,
    "userId" integer NOT NULL,
    "itemId" integer NOT NULL,
    "isEquipped" boolean DEFAULT false,
    "acquiredAt" timestamp with time zone,
    quantity integer DEFAULT 1,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL
);


ALTER TABLE public."UserItems" OWNER TO postgres;

--
-- Name: UserItems_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."UserItems_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."UserItems_id_seq" OWNER TO postgres;

--
-- Name: UserItems_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."UserItems_id_seq" OWNED BY public."UserItems".id;


--
-- Name: Users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Users" (
    id integer NOT NULL,
    "telegramId" bigint,
    username character varying(255) NOT NULL,
    avatar character varying(255) DEFAULT '/avatars/default.png'::character varying,
    coins integer DEFAULT 100,
    level integer DEFAULT 1,
    experience integer DEFAULT 0,
    language character varying(255) DEFAULT 'ru'::character varying,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL,
    donate_coins integer DEFAULT 10,
    "canReceiveTrades" boolean DEFAULT true NOT NULL,
    "referralCode" character varying(255),
    "referredBy" integer,
    "totalReferralEarnings" integer DEFAULT 0,
    "lastReferralPayoutDate" timestamp with time zone,
    "lastTyperGame" timestamp with time zone,
    "lastMatchGame" timestamp with time zone,
    "isBanned" boolean DEFAULT false,
    "banReason" text,
    "bannedAt" timestamp with time zone,
    "bannedBy" integer,
    "banExpiresAt" timestamp with time zone,
    "lastClaimed" timestamp with time zone,
    "lastGemFeverGame" timestamp with time zone,
    "hasSeenWelcomeModal" boolean DEFAULT false NOT NULL,
    role public."enum_Users_role" DEFAULT 'user'::public."enum_Users_role" NOT NULL
);


ALTER TABLE public."Users" OWNER TO postgres;

--
-- Name: Users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public."Users_id_seq"
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public."Users_id_seq" OWNER TO postgres;

--
-- Name: Users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public."Users_id_seq" OWNED BY public."Users".id;


--
-- Name: BrandInvites id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."BrandInvites" ALTER COLUMN id SET DEFAULT nextval('public."BrandInvites_id_seq"'::regclass);


--
-- Name: BrandMembers id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."BrandMembers" ALTER COLUMN id SET DEFAULT nextval('public."BrandMembers_id_seq"'::regclass);


--
-- Name: Brands id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Brands" ALTER COLUMN id SET DEFAULT nextval('public."Brands_id_seq"'::regclass);


--
-- Name: Comments id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Comments" ALTER COLUMN id SET DEFAULT nextval('public."Comments_id_seq"'::regclass);


--
-- Name: Exchanges id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Exchanges" ALTER COLUMN id SET DEFAULT nextval('public."Exchanges_id_seq"'::regclass);


--
-- Name: ItemHistories id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ItemHistories" ALTER COLUMN id SET DEFAULT nextval('public."ItemHistories_id_seq"'::regclass);


--
-- Name: Items id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Items" ALTER COLUMN id SET DEFAULT nextval('public."Items_id_seq"'::regclass);


--
-- Name: News id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."News" ALTER COLUMN id SET DEFAULT nextval('public."News_id_seq"'::regclass);


--
-- Name: NewsNoApproves id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."NewsNoApproves" ALTER COLUMN id SET DEFAULT nextval('public."NewsNoApproves_id_seq"'::regclass);


--
-- Name: NewsViews id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."NewsViews" ALTER COLUMN id SET DEFAULT nextval('public."NewsViews_id_seq"'::regclass);


--
-- Name: Referrals id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Referrals" ALTER COLUMN id SET DEFAULT nextval('public."Referrals_id_seq"'::regclass);


--
-- Name: Shop id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Shop" ALTER COLUMN id SET DEFAULT nextval('public."Shops_id_seq"'::regclass);


--
-- Name: ShowParticipations id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ShowParticipations" ALTER COLUMN id SET DEFAULT nextval('public."ShowParticipations_id_seq"'::regclass);


--
-- Name: ShowStages id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ShowStages" ALTER COLUMN id SET DEFAULT nextval('public."ShowStages_id_seq"'::regclass);


--
-- Name: Shows id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Shows" ALTER COLUMN id SET DEFAULT nextval('public."Shows_id_seq"'::regclass);


--
-- Name: TradeItems id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."TradeItems" ALTER COLUMN id SET DEFAULT nextval('public."TradeItems_id_seq"'::regclass);


--
-- Name: Trades id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Trades" ALTER COLUMN id SET DEFAULT nextval('public."Trades_id_seq"'::regclass);


--
-- Name: Transactions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Transactions" ALTER COLUMN id SET DEFAULT nextval('public."Transactions_id_seq"'::regclass);


--
-- Name: UserItems id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."UserItems" ALTER COLUMN id SET DEFAULT nextval('public."UserItems_id_seq"'::regclass);


--
-- Name: Users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Users" ALTER COLUMN id SET DEFAULT nextval('public."Users_id_seq"'::regclass);


--
-- Data for Name: BrandInvites; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."BrandInvites" (id, "brandId", "userId", "inviterId", status, message, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: BrandMembers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."BrandMembers" (id, "userId", "brandId", role, "joinedAt", contribution, "createdAt", "updatedAt") FROM stdin;
58	66	49	руководитель	2025-07-24 11:38:22.568+03	0	2025-07-24 11:38:22.568+03	2025-07-24 11:38:22.568+03
\.


--
-- Data for Name: Brands; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Brands" (id, name, description, logo, "creatorId", "membersCount", rating, level, experience, coins, reputation, profitability, innovation, "createdAt", "updatedAt") FROM stdin;
49	123	\N	/logos/default.png	66	1	0	1	0	0	0	0	0	2025-07-24 11:38:22.566+03	2025-07-24 11:38:22.566+03
\.


--
-- Data for Name: Comments; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Comments" (id, "newsId", "userId", content, "parentId", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: Exchanges; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Exchanges" (id, "itemId", "sellerId", price, quantity, status, "createdAt", "expiresAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: ItemHistories; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."ItemHistories" (id, "itemId", "userId", action, details, quantity, "relatedUserId", "relatedItemId", "transactionId", "createdAt", "updatedAt") FROM stdin;
309	56	54	acquire	Предмет выдан администратором (Dbarbashev)	1	\N	\N	\N	2025-07-01 18:53:24.447+03	2025-07-01 18:53:24.447+03
310	56	54	acquire	Предмет выдан администратором (Dbarbashev)	1	\N	\N	\N	2025-07-01 18:53:59.055+03	2025-07-01 18:53:59.055+03
311	56	54	equip	Экипирован предмет RAF SIMONS в слот chest	1	\N	\N	\N	2025-07-01 18:54:06.351+03	2025-07-01 18:54:06.351+03
314	57	54	acquire	Предмет выдан администратором (Dbarbashev)	1	\N	\N	\N	2025-07-01 19:04:21.207+03	2025-07-01 19:04:21.207+03
315	56	54	unequip	Снят предмет RAF SIMONS из слота chest	1	\N	\N	\N	2025-07-01 19:04:31.507+03	2025-07-01 19:04:31.507+03
316	57	54	equip	Экипирован предмет ADIDAS х Y-3 в слот chest	1	\N	\N	\N	2025-07-01 19:04:31.63+03	2025-07-01 19:04:31.63+03
317	58	54	acquire	Предмет выдан администратором (Dbarbashev)	1	\N	\N	\N	2025-07-01 19:06:33.922+03	2025-07-01 19:06:33.922+03
318	57	54	unequip	Снят предмет ADIDAS х Y-3 из слота chest	1	\N	\N	\N	2025-07-01 19:06:57.517+03	2025-07-01 19:06:57.517+03
319	58	54	equip	Экипирован предмет GOSHA RUBCHINSKIY в слот chest	1	\N	\N	\N	2025-07-01 19:06:57.644+03	2025-07-01 19:06:57.644+03
320	59	54	acquire	Предмет выдан администратором (Dbarbashev)	1	\N	\N	\N	2025-07-01 19:10:18.182+03	2025-07-01 19:10:18.182+03
321	58	54	unequip	Снят предмет GOSHA RUBCHINSKIY из слота chest	1	\N	\N	\N	2025-07-01 19:10:28.95+03	2025-07-01 19:10:28.95+03
322	59	54	equip	Экипирован предмет DICKIЕS в слот chest	1	\N	\N	\N	2025-07-01 19:10:29.071+03	2025-07-01 19:10:29.071+03
323	59	54	unequip	Снят предмет DICKIЕS из слота chest	1	\N	\N	\N	2025-07-01 19:10:29.424+03	2025-07-01 19:10:29.424+03
324	59	54	equip	Экипирован предмет DICKIЕS в слот chest	1	\N	\N	\N	2025-07-01 19:10:30.227+03	2025-07-01 19:10:30.227+03
325	40	54	acquire	Предмет выдан администратором (Dbarbashev)	1	\N	\N	\N	2025-07-01 19:10:55.967+03	2025-07-01 19:10:55.967+03
326	39	54	acquire	Предмет выдан администратором (Dbarbashev)	1	\N	\N	\N	2025-07-01 19:11:03.361+03	2025-07-01 19:11:03.361+03
327	60	54	acquire	Предмет выдан администратором (Dbarbashev)	1	\N	\N	\N	2025-07-01 19:13:14.001+03	2025-07-01 19:13:14.002+03
328	10	54	acquire	Предмет выдан администратором (Dbarbashev)	1	\N	\N	\N	2025-07-01 19:13:21.742+03	2025-07-01 19:13:21.742+03
329	16	54	acquire	Предмет выдан администратором (Dbarbashev)	1	\N	\N	\N	2025-07-01 19:13:29.075+03	2025-07-01 19:13:29.075+03
330	14	54	acquire	Предмет выдан администратором (Dbarbashev)	1	\N	\N	\N	2025-07-01 19:13:38.703+03	2025-07-01 19:13:38.703+03
331	38	54	acquire	Предмет выдан администратором (Dbarbashev)	1	\N	\N	\N	2025-07-01 19:13:49.054+03	2025-07-01 19:13:49.054+03
332	18	54	acquire	Предмет выдан администратором (Dbarbashev)	1	\N	\N	\N	2025-07-01 19:13:54.6+03	2025-07-01 19:13:54.6+03
333	18	54	equip	Экипирован предмет PUMA в слот legs	1	\N	\N	\N	2025-07-01 19:15:14.728+03	2025-07-01 19:15:14.729+03
334	59	54	unequip	Снят предмет DICKIЕS из слота chest	1	\N	\N	\N	2025-07-01 19:15:33.078+03	2025-07-01 19:15:33.079+03
335	14	54	equip	Экипирован предмет ADIDAS x BALENCIAGA в слот chest	1	\N	\N	\N	2025-07-01 19:15:33.201+03	2025-07-01 19:15:33.201+03
336	14	54	unequip	Снят предмет ADIDAS x BALENCIAGA из слота chest	1	\N	\N	\N	2025-07-01 19:15:33.48+03	2025-07-01 19:15:33.48+03
337	14	54	equip	Экипирован предмет ADIDAS x BALENCIAGA в слот chest	1	\N	\N	\N	2025-07-01 19:15:34.132+03	2025-07-01 19:15:34.132+03
338	14	54	unequip	Снят предмет ADIDAS x BALENCIAGA из слота chest	1	\N	\N	\N	2025-07-01 19:16:14.818+03	2025-07-01 19:16:14.818+03
339	60	54	equip	Экипирован предмет PUMА в слот chest	1	\N	\N	\N	2025-07-01 19:16:14.945+03	2025-07-01 19:16:14.945+03
344	15	54	acquire	Предмет выдан администратором (Dbarbashev)	1	\N	\N	\N	2025-07-01 19:18:22.647+03	2025-07-01 19:18:22.647+03
345	36	54	acquire	Предмет выдан администратором (Dbarbashev)	1	\N	\N	\N	2025-07-01 19:18:53.275+03	2025-07-01 19:18:53.275+03
356	11	54	acquire	Предмет выдан администратором (Dbarbashev)	1	\N	\N	\N	2025-07-01 19:19:40.762+03	2025-07-01 19:19:40.762+03
357	13	54	acquire	Предмет выдан администратором (Dbarbashev)	1	\N	\N	\N	2025-07-01 19:19:50.357+03	2025-07-01 19:19:50.357+03
358	30	54	acquire	Предмет выдан администратором (Dbarbashev)	1	\N	\N	\N	2025-07-01 19:22:26.959+03	2025-07-01 19:22:26.959+03
359	34	54	acquire	Предмет выдан администратором (Dbarbashev)	1	\N	\N	\N	2025-07-01 19:30:28.249+03	2025-07-01 19:30:28.249+03
360	34	54	acquire	Предмет выдан администратором (Dbarbashev)	1	\N	\N	\N	2025-07-01 19:30:32.075+03	2025-07-01 19:30:32.076+03
361	34	54	acquire	Предмет выдан администратором (Dbarbashev)	1	\N	\N	\N	2025-07-01 19:30:32.117+03	2025-07-01 19:30:32.118+03
362	60	54	unequip	Снят предмет PUMА из слота chest	1	\N	\N	\N	2025-07-01 19:31:10.425+03	2025-07-01 19:31:10.426+03
363	16	54	equip	Экипирован предмет MONCLER x SALEHE BEMBURY в слот chest	1	\N	\N	\N	2025-07-01 19:31:24.387+03	2025-07-01 19:31:24.387+03
364	16	54	unequip	Снят предмет MONCLER x SALEHE BEMBURY из слота chest	1	\N	\N	\N	2025-07-01 19:35:38.153+03	2025-07-01 19:35:38.153+03
365	56	54	equip	Экипирован предмет RAF SIMONS в слот chest	1	\N	\N	\N	2025-07-01 19:35:38.379+03	2025-07-01 19:35:38.379+03
\.


--
-- Data for Name: Items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Items" (id, name, description, image, model3d, type, slot, rarity, price, "isAvailableInShop", "isLimited", "totalAvailable", "remainingStock", stats, "releaseDate", "createdAt", "updatedAt", "shopPriceType", "lastShopUpdate") FROM stdin;
11	CALVIN KLEIN	BLACK HOODIE	/uploads/items/images/1750434715135-489d4d9039d92734863a1f722a34a280.webp	/uploads/items/models/1750434716840-6a0c3d6a312204e2fabeec44ba532a6d.glb	clothing	chest	rare	300	t	t	35000	35000	{}	2025-06-20 18:51:59.137+03	2025-06-20 18:51:59.138+03	2025-06-20 18:51:59.138+03	coins	\N
13	NUMBER (N)INE	BLACK T-SHIRT	/uploads/items/images/1750435411175-722ed5093809b3535fc7d090df3f193c.webp	/uploads/items/models/1750435411291-97365066c09d212ed870d0691278826c.glb	clothing	chest	epic	750	t	t	15000	15000	{}	2025-06-20 19:03:31.799+03	2025-06-20 19:03:31.799+03	2025-06-20 19:03:31.799+03	coins	\N
15	COMME DES GARCONS	BLACK HOODIE	/uploads/items/images/1750441888674-b100b8ef5fb4985b0175bf760b2bb19d.webp	/uploads/items/models/1750441888977-04b6933b15abb83533eb0919794614d8.glb	clothing	chest	epic	500	t	t	25000	25000	{}	2025-06-20 20:51:29.493+03	2025-06-20 20:51:29.493+03	2025-06-20 20:51:29.493+03	coins	\N
14	ADIDAS x BALENCIAGA	BLACK ZIP HOODIE	/uploads/items/images/1750435658863-e46c997e2b5488e3812efc7f4f25fe2d.webp	/uploads/items/models/1750435659530-c641b2c20ca54b637ba016fe15b2b90e.glb	clothing	chest	mythic	1200	t	t	5000	5000	{}	2025-06-20 19:07:42.369+03	2025-06-20 19:07:42.369+03	2025-06-20 19:07:42.369+03	coins	\N
16	MONCLER x SALEHE BEMBURY	GREEN HOODIE	/uploads/items/images/1750920195837-6b50d91dd9323f47c6e0081a142d3020.webp	/uploads/items/models/1750920196032-e0c9fdb454dadb790d6a21cc6ff36bc2.glb	clothing	chest	mythic	1100	t	t	7000	7000	{}	2025-06-26 09:43:16.576+03	2025-06-26 09:43:16.576+03	2025-06-26 09:43:16.576+03	coins	\N
30	DICKIES	BLUE SWEATSHIRT	/uploads/items/images/1750921162561-49d75d91ccd791b3a2ff129c8f4b42a1.webp	/uploads/items/models/1750921163102-1957b9290f8533e462e33ca20477b803.glb	clothing	chest	rare	300	t	t	40000	40000	{}	2025-06-26 09:59:24.021+03	2025-06-26 09:59:24.022+03	2025-06-26 09:59:24.022+03	coins	\N
34	CARHARTT	BLACK T-SHIRT	/uploads/items/images/1750921325188-a00c8ec80091e70ff891c205e96a9f82.webp	/uploads/items/models/1750921325302-9673fae51db9b2a34cca9ada65b396c4.glb	clothing	chest	rare	300	t	t	40000	40000	{}	2025-06-26 10:02:07.227+03	2025-06-26 10:02:07.227+03	2025-06-26 10:02:07.227+03	coins	\N
36	SEX ADDICT	BLACK HOODIE	/uploads/items/images/1750921433597-816e59d229c6a3832071f214f4aceb90.webp	/uploads/items/models/1750921433860-2f34262773755a841bb7b3ed6ce87ee8.glb	clothing	chest	epic	650	t	t	15000	15000	{}	2025-06-26 10:03:54.019+03	2025-06-26 10:03:54.019+03	2025-06-26 10:03:54.019+03	coins	\N
38	SKULL	BLACK LONG SLEEVE	/uploads/items/images/1750921556236-d0d2744adc788d71acb95f2527257095.webp	/uploads/items/models/1750921556286-db24f0894c322fa3fe5e253b100c1f85.glb	clothing	chest	common	250	t	t	40000	40000	{}	2025-06-26 10:05:56.407+03	2025-06-26 10:05:56.407+03	2025-06-26 10:05:56.407+03	coins	\N
18	PUMA	GREY PANTS	/uploads/items/images/1750920377351-3872e0acbacc6d0eee33d974d1579e1f.webp	/uploads/items/models/1750920377859-2a08894461aa9f02483c9febe6daeb0f.glb	clothing	legs	common	150	t	t	50000	49999	{}	2025-06-26 09:46:18.922+03	2025-06-26 09:46:18.922+03	2025-06-29 23:32:14.037+03	coins	\N
39	SWAMPGOD	BLACK HOODIE	/uploads/items/images/1750921661589-a6bc4c793fb23de5417e5f2d03712f3b.webp	/uploads/items/models/1750921661698-ae280dcdaca1bc8c912835d538b740ca.glb	clothing	chest	mythic	900	t	t	10000	9998	{}	2025-06-26 10:07:42.715+03	2025-06-26 10:07:42.715+03	2025-07-01 17:37:48.619+03	coins	\N
40	ADIDAS x Y-3	BLACK LONG SLEEVE	/uploads/items/images/1750921763425-b0dd2f80b2355b06af953642442ac07a.webp	/uploads/items/models/1750921763644-520ed1dc44140b3a5cd65f0ff8ad978c.glb	clothing	chest	epic	700	t	t	15000	14999	{}	2025-06-26 10:09:23.749+03	2025-06-26 10:09:23.749+03	2025-07-01 18:36:35.382+03	coins	\N
56	RAF SIMONS	BEIGE SWEATER	/uploads/items/images/1751385131696-543656422e755d64b7b83257fdafc63f.webp	/uploads/items/models/1751385131831-b4da096888aa167414e2af10d9db5015.glb	clothing	chest	epic	700	t	t	15000	15000	{}	2025-07-01 18:52:12.114+03	2025-07-01 18:52:12.115+03	2025-07-01 18:52:12.115+03	coins	\N
57	ADIDAS х Y-3	BLACK T-SHIRT	/uploads/items/images/1751385550299-9b82b3232bde00c3fe9f6c7c0ba583a6.png	/uploads/items/models/1751385550784-972d751d43d9bee0cb7575f10871bf46.glb	clothing	chest	epic	700	t	t	15000	15000	{}	2025-07-01 18:59:10.884+03	2025-07-01 18:59:10.884+03	2025-07-01 18:59:10.884+03	coins	\N
58	GOSHA RUBCHINSKIY	WHITE T-SHIRT	/uploads/items/images/1751385982374-d6b8cdde12128df19531380c116f10d6.png	/uploads/items/models/1751385982727-c05cef09bd1cfab62f0756987255a49f.glb	clothing	chest	rare	350	t	t	35000	35000	{}	2025-07-01 19:06:22.962+03	2025-07-01 19:06:22.962+03	2025-07-01 19:06:22.962+03	coins	\N
59	DICKIЕS	WHITE T-SHIRT	/uploads/items/images/1751386204154-43a91989dda9a385ca964d2084aa0654.png	/uploads/items/models/1751386204554-2372a6449ef9f31b51f4525f0b6e1167.glb	clothing	chest	rare	300	t	t	40000	40000	{}	2025-07-01 19:10:04.663+03	2025-07-01 19:10:04.663+03	2025-07-01 19:10:04.663+03	coins	\N
60	PUMА	BLACK T-SHIRT	/uploads/items/images/1751386383546-1e29b2995bcd1b18719d845157898058.png	/uploads/items/models/1751386383854-7485f9722d17f49a0c76b51d417f35c8.glb	clothing	chest	common	150	t	t	50000	50000	{}	2025-07-01 19:13:03.905+03	2025-07-01 19:13:03.906+03	2025-07-01 19:13:03.906+03	coins	\N
10	FASHION KILLA	PINK ZIP HOODIE	/uploads/items/images/1750434074571-d7268643b7755afa65fe5c0b3b88029a.webp	/uploads/items/models/1750434076210-34049a7c283ce434c981020a3569b34b.glb	clothing	chest	epic	110	t	t	20000	19994	{}	2025-06-20 18:41:19.437+03	2025-06-20 18:41:19.437+03	2025-07-01 18:48:43.196+03	donate_coins	\N
\.


--
-- Data for Name: News; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."News" (id, title, content, image, "createdBy", "brandId", "publicationDate", category, views, likes, "createdAt", "updatedAt", source, "sourceUrl") FROM stdin;
9	Rick Owens	SS26	/news/1751387081688-telegram_image.jpg	\N	\N	2025-07-01 19:25:39.18+03	\N	17	0	2025-07-01 19:25:39.18+03	2025-07-26 19:34:12.586+03	FCKFSH News Test	https://t.me/testfcknew/46
10	We're Live	We're Live	/news/1751387482687-telegram_image.jpg	\N	\N	2025-07-01 19:31:38.315+03	\N	21	1	2025-07-01 19:31:38.315+03	2025-07-26 19:34:12.588+03	FCKFSH News Test	https://t.me/testfcknew/47
\.


--
-- Data for Name: NewsLikes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."NewsLikes" ("newsId", "userId", "createdAt") FROM stdin;
\.


--
-- Data for Name: NewsNoApproves; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."NewsNoApproves" (id, title, content, image, source, "sourceUrl", category, "createdBy", "brandId", "importanceLevel", "moderationNote", "createdAt", "updatedAt", status, "rejectionReason", "moderatedBy", "moderatedAt") FROM stdin;
2	тестовая запись	тестовая запись	/news/1750334887301-telegram_image.jpg	FCKFSH News Test	https://t.me/testfcknew/28	\N	\N	\N	0	\N	2025-06-19 15:08:09.308+03	2025-06-19 15:08:32.474+03	approved	\N	33	2025-06-19 15:08:32.474+03
1	ку	ку	\N	FCKFSH News Test	https://t.me/testfcknew/27	\N	\N	\N	0	\N	2025-06-19 15:07:22.738+03	2025-06-19 15:16:05.558+03	rejected	фейк	33	2025-06-19 15:16:05.558+03
3	тестовая запись	тестовая запись	/news/1750337336049-telegram_image.jpg	FCKFSH News Test	https://t.me/testfcknew/29	\N	\N	\N	0	\N	2025-06-19 15:48:57.717+03	2025-06-19 15:49:17.862+03	approved	\N	33	2025-06-19 15:49:17.862+03
4	sevyn0000 for SAM FINGER	sevyn0000 for SAM FINGER\n\n— ph by jackpekarsky & sxuicune, styling by jackpekarsky, art direction by karchmielewski	/news/1750338154925-telegram_image.jpg	FCKFSH News Test	https://t.me/testfcknew/35	\N	\N	\N	0	\N	2025-06-19 16:02:36.135+03	2025-06-19 16:02:51.798+03	approved	\N	33	2025-06-19 16:02:51.798+03
6	123	123	\N	FCKFSH News Test	https://t.me/testfcknew/39	\N	\N	\N	0	\N	2025-06-19 16:16:09.953+03	2025-06-19 16:16:22.318+03	rejected	test	33	2025-06-19 16:16:22.317+03
5	sevyn0000 for SAM FINGER	— ph by jackpekarsky & sxuicune, styling by jackpekarsky, art direction by karchmielewski	/news/1750338958705-telegram_image.jpg	FCKFSH News Test	https://t.me/testfcknew/38	\N	\N	\N	0	\N	2025-06-19 16:16:00.438+03	2025-06-19 16:16:26.234+03	approved	\N	33	2025-06-19 16:16:26.234+03
7	frf	frf	\N	FCKFSH News Test	https://t.me/testfcknew/40	\N	\N	\N	0	\N	2025-06-19 16:16:53.598+03	2025-06-19 16:24:58.334+03	approved	\N	33	2025-06-19 16:24:58.334+03
8	3123	3123	\N	FCKFSH News Test	https://t.me/testfcknew/41	\N	\N	\N	0	\N	2025-06-19 16:24:53.198+03	2025-06-19 16:29:02.245+03	approved	\N	33	2025-06-19 16:29:02.245+03
9	PROTOTYPES 	BEST CLOTCHING	/news/1751152857709-telegram_image.jpg	FCKFSH News Test	https://t.me/testfcknew/44	\N	\N	\N	0	\N	2025-06-29 02:20:58.727+03	2025-06-29 02:21:28.181+03	approved	\N	33	2025-06-29 02:21:28.181+03
10	RICK Owens	2025	/news/1751232275135-telegram_image.jpg	FCKFSH News Test	https://t.me/testfcknew/45	\N	\N	\N	0	\N	2025-06-30 00:24:37.345+03	2025-06-30 00:25:37.512+03	approved	\N	33	2025-06-30 00:25:37.512+03
11	Rick Owens	SS26	/news/1751387081688-telegram_image.jpg	FCKFSH News Test	https://t.me/testfcknew/46	\N	\N	\N	0	\N	2025-07-01 19:24:42.842+03	2025-07-01 19:25:39.182+03	approved	\N	33	2025-07-01 19:25:39.182+03
12	We're Live	We're Live	/news/1751387482687-telegram_image.jpg	FCKFSH News Test	https://t.me/testfcknew/47	\N	\N	\N	0	\N	2025-07-01 19:31:23.305+03	2025-07-01 19:31:38.317+03	approved	\N	33	2025-07-01 19:31:38.316+03
\.


--
-- Data for Name: NewsViews; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."NewsViews" (id, "newsId", "userId", "ipAddress", "viewedAt", "createdAt", "updatedAt") FROM stdin;
15	9	\N	45.144.52.160	2025-07-14 11:59:24.822+03	2025-07-14 11:59:24.823+03	2025-07-14 11:59:24.823+03
16	10	\N	45.144.52.160	2025-07-14 11:59:24.847+03	2025-07-14 11:59:24.847+03	2025-07-14 11:59:24.847+03
17	10	\N	195.49.187.78	2025-07-14 12:01:05.063+03	2025-07-14 12:01:05.064+03	2025-07-14 12:01:05.064+03
18	9	\N	195.49.187.78	2025-07-14 12:01:05.065+03	2025-07-14 12:01:05.065+03	2025-07-14 12:01:05.065+03
19	9	\N	213.176.93.25	2025-07-15 16:02:07.198+03	2025-07-15 16:02:07.199+03	2025-07-15 16:02:07.199+03
20	10	\N	213.176.93.25	2025-07-15 16:02:07.255+03	2025-07-15 16:02:07.255+03	2025-07-15 16:02:07.255+03
21	10	\N	46.62.20.223	2025-07-15 16:08:33.545+03	2025-07-15 16:08:33.545+03	2025-07-15 16:08:33.545+03
22	9	\N	46.62.20.223	2025-07-15 16:08:33.549+03	2025-07-15 16:08:33.549+03	2025-07-15 16:08:33.549+03
23	9	\N	213.176.93.25	2025-07-15 17:55:46.466+03	2025-07-15 17:55:46.466+03	2025-07-15 17:55:46.466+03
24	10	\N	213.176.93.25	2025-07-15 17:55:46.496+03	2025-07-15 17:55:46.497+03	2025-07-15 17:55:46.497+03
25	10	\N	45.144.52.185	2025-07-17 00:33:05.923+03	2025-07-17 00:33:05.924+03	2025-07-17 00:33:05.924+03
26	9	\N	45.144.52.185	2025-07-17 00:33:05.925+03	2025-07-17 00:33:05.925+03	2025-07-17 00:33:05.925+03
27	10	\N	45.144.52.185	2025-07-17 00:33:05.926+03	2025-07-17 00:33:05.926+03	2025-07-17 00:33:05.926+03
28	9	\N	45.144.52.185	2025-07-17 00:33:05.927+03	2025-07-17 00:33:05.927+03	2025-07-17 00:33:05.927+03
29	10	\N	45.144.52.185	2025-07-17 01:20:16.707+03	2025-07-17 01:20:16.708+03	2025-07-17 01:20:16.708+03
30	10	66	45.144.52.184	2025-07-17 13:29:16.085+03	2025-07-17 13:29:16.086+03	2025-07-17 13:29:16.086+03
31	10	66	45.144.52.184	2025-07-17 13:29:16.086+03	2025-07-17 13:29:16.086+03	2025-07-17 13:29:16.086+03
32	10	66	46.62.20.223	2025-07-20 22:29:31.773+03	2025-07-20 22:29:31.774+03	2025-07-20 22:29:31.774+03
33	9	66	46.62.20.223	2025-07-20 22:29:31.779+03	2025-07-20 22:29:31.78+03	2025-07-20 22:29:31.78+03
34	10	66	147.45.198.56	2025-07-24 10:24:26.437+03	2025-07-24 10:24:26.438+03	2025-07-24 10:24:26.438+03
35	10	66	185.149.146.194	2025-07-24 10:57:22.626+03	2025-07-24 10:57:22.626+03	2025-07-24 10:57:22.626+03
36	10	66	185.149.146.194	2025-07-24 10:57:22.628+03	2025-07-24 10:57:22.628+03	2025-07-24 10:57:22.628+03
37	9	66	185.149.146.194	2025-07-24 10:57:23.646+03	2025-07-24 10:57:23.646+03	2025-07-24 10:57:23.646+03
38	9	66	185.149.146.194	2025-07-24 10:57:23.647+03	2025-07-24 10:57:23.647+03	2025-07-24 10:57:23.647+03
39	10	66	147.45.198.55	2025-07-24 11:01:11.863+03	2025-07-24 11:01:11.864+03	2025-07-24 11:01:11.864+03
40	10	66	147.45.198.55	2025-07-24 11:01:11.865+03	2025-07-24 11:01:11.865+03	2025-07-24 11:01:11.865+03
41	10	66	147.45.198.56	2025-07-24 11:30:33.715+03	2025-07-24 11:30:33.715+03	2025-07-24 11:30:33.715+03
42	10	66	147.45.198.93	2025-07-24 11:36:21.242+03	2025-07-24 11:36:21.242+03	2025-07-24 11:36:21.242+03
43	9	66	147.45.198.56	2025-07-24 11:47:02.292+03	2025-07-24 11:47:02.292+03	2025-07-24 11:47:02.292+03
44	10	66	147.45.198.55	2025-07-24 12:05:01.327+03	2025-07-24 12:05:01.328+03	2025-07-24 12:05:01.328+03
45	10	69	77.238.251.167	2025-07-25 15:18:54.605+03	2025-07-25 15:18:54.605+03	2025-07-25 15:18:54.605+03
46	9	69	77.238.251.167	2025-07-25 15:18:54.615+03	2025-07-25 15:18:54.615+03	2025-07-25 15:18:54.615+03
47	9	54	212.124.19.190	2025-07-25 15:23:56.923+03	2025-07-25 15:23:56.923+03	2025-07-25 15:23:56.923+03
48	10	54	212.124.19.190	2025-07-25 15:23:56.924+03	2025-07-25 15:23:56.924+03	2025-07-25 15:23:56.924+03
50	9	69	95.24.31.97	2025-07-25 16:04:40.053+03	2025-07-25 16:04:40.053+03	2025-07-25 16:04:40.053+03
49	10	69	95.24.31.97	2025-07-25 16:04:40.047+03	2025-07-25 16:04:40.048+03	2025-07-25 16:04:40.048+03
51	10	69	77.238.251.167	2025-07-26 19:34:12.573+03	2025-07-26 19:34:12.573+03	2025-07-26 19:34:12.573+03
52	9	69	77.238.251.167	2025-07-26 19:34:12.566+03	2025-07-26 19:34:12.568+03	2025-07-26 19:34:12.568+03
\.


--
-- Data for Name: Referrals; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Referrals" (id, "referrerId", "referredUserId", status, "totalEarnings", "lastPayoutDate", "createdAt", "updatedAt") FROM stdin;
2	66	68	active	0	\N	2025-07-20 22:26:57.797+03	2025-07-20 22:26:57.797+03
\.


--
-- Data for Name: SequelizeMeta; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."SequelizeMeta" (name) FROM stdin;
20250626_add_unique_constraint_to_items.js
20250628_create_shows_tables.js
20250628_update_transaction_enum.js
20250630_add_ban_fields.js
20250628_add_referral_system.js
20250629001142-add_last_claimed_field.js
addMiniGameCooldowns.js
addGameRewardToTransactionType.js
addNewsViewsTable.js
20250701_add_comment_duplicate_prevention.js
20250702_add_welcome_modal_field.js
20250110_drop_unused_tables.js
20250720_rename_shops_table_to_shop.js
\.


--
-- Data for Name: Shop; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Shop" (id, "itemId", "priceType", price, "isActive", "addedAt", "lastUpdated", "sortOrder", "createdAt", "updatedAt") FROM stdin;
50	39	coins	900	t	2025-07-24 11:33:51.903+03	\N	0	2025-07-24 11:33:51.903+03	2025-07-24 11:33:51.903+03
51	11	coins	300	t	2025-07-24 11:33:51.903+03	\N	0	2025-07-24 11:33:51.903+03	2025-07-24 11:33:51.903+03
52	13	coins	750	t	2025-07-24 11:33:51.903+03	\N	0	2025-07-24 11:33:51.903+03	2025-07-24 11:33:51.903+03
53	36	coins	650	t	2025-07-24 11:33:51.903+03	\N	0	2025-07-24 11:33:51.903+03	2025-07-24 11:33:51.903+03
54	10	donate_coins	110	t	2025-07-24 11:33:51.903+03	\N	0	2025-07-24 11:33:51.903+03	2025-07-24 11:33:51.903+03
\.


--
-- Data for Name: ShowParticipations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."ShowParticipations" (id, "userId", "showId", "currentStage", status, "stageStartTime", "stageEndTime", "completedStages", "totalTimeSpent", "rewardClaimed", "lastActivityTime", "attemptsCount", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: ShowStages; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."ShowStages" (id, "showId", "stageNumber", title, description, "hasCaptcha", "captchaType", "timeMinutes", "waitTimeMinutes", "createdAt", "updatedAt") FROM stdin;
1	1	1	Этап 1: Ткань вдохновения	Выбор материалов и концепции	f	button_color	3	1	2025-06-28 14:25:52.962+03	2025-06-28 14:25:52.962+03
2	1	2	Этап 2: Игла и нить	Создание первых эскизов	f	button_color	3	1	2025-06-28 14:25:52.965+03	2025-06-28 14:25:52.965+03
3	1	3	Этап 3: Пробный показ	Репетиция перед главным событием	f	button_color	3	1	2025-06-28 14:25:52.967+03	2025-06-28 14:25:52.967+03
4	1	4	Этап 4: Свет софитов	Подготовка к выходу на подиум	f	button_color	3	1	2025-06-28 14:25:52.969+03	2025-06-28 14:25:52.969+03
5	1	5	Этап 5: Триумф стиля	Финальный показ коллекции	f	button_color	3	1	2025-06-28 14:25:52.971+03	2025-06-28 14:25:52.971+03
6	2	1	Этап 1: Темная эстетика	Погружение в мир авангарда	t	button_color	3	1	2025-06-28 14:25:52.972+03	2025-06-28 14:25:52.972+03
7	2	2	Этап 2: Архитектура формы	Создание структурных силуэтов	t	button_color	3	1	2025-06-28 14:25:52.974+03	2025-06-28 14:25:52.974+03
8	2	3	Этап 3: Готическая элегантность	Работа с драпировками	f	button_color	3	1	2025-06-28 14:25:52.975+03	2025-06-28 14:25:52.975+03
9	2	4	Этап 4: Подиумная драма	Репетиция перед показом	f	button_color	3	1	2025-06-28 14:25:52.977+03	2025-06-28 14:25:52.977+03
10	2	5	Этап 5: Мастерство тьмы	Финальная презентация коллекции	t	button_color	3	1	2025-06-28 14:25:52.979+03	2025-06-28 14:25:52.979+03
\.


--
-- Data for Name: Shows; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Shows" (id, name, brand, description, "requiredLevel", "totalStages", "stageTimeMinutes", "waitTimeMinutes", "rewardCoins", "backgroundImage", "brandIcon", "isActive", "maxAttemptsPerStage", "cooldownHours", "createdAt", "updatedAt") FROM stdin;
1	Versace Spring-Summer 2025	Versace	Весна-лето Милан 2025	5	5	3	1	500	/shows/background/versace.webp	/shows/brand_icons/versace.svg	t	3	24	2025-06-28 14:25:52.945+03	2025-06-28 14:25:52.945+03
2	Rick Owens Spring-Summer 2025	Rick Owens	Весна-лето Париж 2025	10	5	3	1	1000	/shows/background/rick_owens.webp	/shows/brand_icons/rick_owens.svg	t	3	24	2025-06-28 14:25:52.959+03	2025-06-28 14:25:52.959+03
\.


--
-- Data for Name: TradeItems; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."TradeItems" (id, "tradeId", "userItemId", "userId", quantity, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: Trades; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Trades" (id, "initiatorId", "receiverId", status, message, "createdAt", "updatedAt", "completedAt") FROM stdin;
\.


--
-- Data for Name: Transactions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Transactions" (id, "userId", type, amount, description, "itemId", "targetUserId", "brandId", "gameId", "createdAt", "updatedAt", "telegramPaymentChargeId", "invoicePayload") FROM stdin;
40	54	game_reward	100	Награда за игру typer (100% успеха)	\N	\N	\N	\N	2025-07-01 12:11:49.575+03	2025-07-01 12:11:49.575+03	\N	\N
41	54	game_reward	100	Награда за игру typer (100% успеха)	\N	\N	\N	\N	2025-07-01 12:11:49.576+03	2025-07-01 12:11:49.576+03	\N	\N
42	54	game_reward	100	Награда за победу в игре GemFever	\N	\N	\N	\N	2025-07-01 12:14:39.153+03	2025-07-01 12:14:39.153+03	\N	\N
43	54	game_reward	100	Награда за победу в игре GemFever	\N	\N	\N	\N	2025-07-01 12:14:39.154+03	2025-07-01 12:14:39.154+03	\N	\N
44	54	game_reward	50	Награда за игру match (100% успеха)	\N	\N	\N	\N	2025-07-01 12:15:47.631+03	2025-07-01 12:15:47.631+03	\N	\N
45	54	game_reward	50	Награда за игру match (100% успеха)	\N	\N	\N	\N	2025-07-01 12:15:47.655+03	2025-07-01 12:15:47.655+03	\N	\N
91	66	donate_coins_purchase	20	Покупка 20 сапфиров через Telegram Stars (s1)	\N	\N	\N	\N	2025-07-24 12:31:48.574+03	2025-07-24 12:31:48.575+03	stxNHFBtoV0VAUPXgdhECUGV5HzGGCE_ww0LKYAKYLAOXStCEB0SqD2uw9OO0rPRIaeecJXjoqF1-ChefNx_GQy5IzHi5OAZoRrWfkNgUHICVLkIxuk98I3asU0WPmIE0xr	stars_purchase_66_s1_1753349500800
92	66	donate_coins_purchase	20	Покупка 20 сапфиров через Telegram Stars (s1)	\N	\N	\N	\N	2025-07-24 12:37:19.894+03	2025-07-24 12:37:19.894+03	stx7x7BN59_Ks5geH-DdMxUycEVU7GtH9XS_bqEapDC7iUdz-5WtGqa3OqncwBm9o26V2azvq8OBSNfdqUgwaENQJLqUn_9Yp-jzhoBhmhlbV9IpFHltGryPgeRWp6XoDfC	stars_purchase_66_s1_1753349837619
93	69	game_reward	100	Награда за игру typer (100% успеха)	\N	\N	\N	\N	2025-07-25 15:06:31.855+03	2025-07-25 15:06:31.855+03	\N	\N
94	69	game_reward	7	Награда за игру match (15% успеха)	\N	\N	\N	\N	2025-07-25 22:17:00.956+03	2025-07-25 22:17:00.956+03	\N	\N
95	69	game_reward	3	Награда за игру match (7% успеха)	\N	\N	\N	\N	2025-07-25 22:29:06.727+03	2025-07-25 22:29:06.727+03	\N	\N
96	69	game_reward	3	Награда за игру match (7% успеха)	\N	\N	\N	\N	2025-07-25 22:30:24.363+03	2025-07-25 22:30:24.363+03	\N	\N
97	69	game_reward	3	Награда за игру match (7% успеха)	\N	\N	\N	\N	2025-07-25 22:31:55.914+03	2025-07-25 22:31:55.914+03	\N	\N
98	69	game_reward	3	Награда за игру match (7% успеха)	\N	\N	\N	\N	2025-07-25 22:34:58.41+03	2025-07-25 22:34:58.41+03	\N	\N
99	69	game_reward	3	Награда за игру match (7% успеха)	\N	\N	\N	\N	2025-07-25 22:40:06.672+03	2025-07-25 22:40:06.672+03	\N	\N
100	69	game_reward	5	Награда за игру match (10% успеха)	\N	\N	\N	\N	2025-07-25 22:44:34.267+03	2025-07-25 22:44:34.267+03	\N	\N
101	69	game_reward	5	Награда за игру match (10% успеха)	\N	\N	\N	\N	2025-07-25 22:45:06.665+03	2025-07-25 22:45:06.665+03	\N	\N
102	69	game_reward	5	Награда за игру match (10% успеха)	\N	\N	\N	\N	2025-07-25 22:47:59.405+03	2025-07-25 22:47:59.405+03	\N	\N
103	69	game_reward	5	Награда за игру match (10% успеха)	\N	\N	\N	\N	2025-07-25 22:49:58.938+03	2025-07-25 22:49:58.938+03	\N	\N
104	69	game_reward	5	Награда за игру match (10% успеха)	\N	\N	\N	\N	2025-07-25 22:51:07.461+03	2025-07-25 22:51:07.462+03	\N	\N
105	69	game_reward	5	Награда за игру match (10% успеха)	\N	\N	\N	\N	2025-07-25 22:51:40.631+03	2025-07-25 22:51:40.631+03	\N	\N
107	69	game_reward	5	Награда за игру match (10% успеха)	\N	\N	\N	\N	2025-07-25 22:53:35.535+03	2025-07-25 22:53:35.535+03	\N	\N
106	69	game_reward	5	Награда за игру match (10% успеха)	\N	\N	\N	\N	2025-07-25 22:53:35.534+03	2025-07-25 22:53:35.535+03	\N	\N
108	69	game_reward	0	Награда за игру match (0% успеха)	\N	\N	\N	\N	2025-07-25 23:00:59.024+03	2025-07-25 23:00:59.024+03	\N	\N
109	69	game_reward	0	Награда за игру match (0% успеха)	\N	\N	\N	\N	2025-07-25 23:00:59.022+03	2025-07-25 23:00:59.022+03	\N	\N
110	69	game_reward	5	Награда за игру match (10% успеха)	\N	\N	\N	\N	2025-07-25 23:05:57.777+03	2025-07-25 23:05:57.777+03	\N	\N
111	69	game_reward	5	Награда за игру match (10% успеха)	\N	\N	\N	\N	2025-07-25 23:05:57.782+03	2025-07-25 23:05:57.782+03	\N	\N
112	69	game_reward	0	Награда за игру match (0% успеха)	\N	\N	\N	\N	2025-07-25 23:07:20.275+03	2025-07-25 23:07:20.275+03	\N	\N
113	69	game_reward	10	Награда за игру match (20% успеха)	\N	\N	\N	\N	2025-07-25 23:13:56.328+03	2025-07-25 23:13:56.329+03	\N	\N
114	69	game_reward	10	Награда за игру match (20% успеха)	\N	\N	\N	\N	2025-07-25 23:13:56.331+03	2025-07-25 23:13:56.331+03	\N	\N
116	69	game_reward	5	Награда за игру match (10% успеха)	\N	\N	\N	\N	2025-07-25 23:16:38.74+03	2025-07-25 23:16:38.74+03	\N	\N
115	69	game_reward	5	Награда за игру match (10% успеха)	\N	\N	\N	\N	2025-07-25 23:16:38.738+03	2025-07-25 23:16:38.738+03	\N	\N
117	69	game_reward	5	Награда за игру match (10% успеха)	\N	\N	\N	\N	2025-07-25 23:21:18.956+03	2025-07-25 23:21:18.956+03	\N	\N
118	69	game_reward	5	Награда за игру match (10% успеха)	\N	\N	\N	\N	2025-07-25 23:21:18.957+03	2025-07-25 23:21:18.957+03	\N	\N
120	69	game_reward	5	Награда за игру match (10% успеха)	\N	\N	\N	\N	2025-07-25 23:24:00.411+03	2025-07-25 23:24:00.411+03	\N	\N
119	69	game_reward	5	Награда за игру match (10% успеха)	\N	\N	\N	\N	2025-07-25 23:24:00.412+03	2025-07-25 23:24:00.413+03	\N	\N
121	69	game_reward	10	Награда за игру match (20% успеха)	\N	\N	\N	\N	2025-07-25 23:25:14.221+03	2025-07-25 23:25:14.221+03	\N	\N
122	69	game_reward	10	Награда за игру match (20% успеха)	\N	\N	\N	\N	2025-07-25 23:25:14.223+03	2025-07-25 23:25:14.223+03	\N	\N
123	69	game_reward	18	Награда за игру gemfever (25% успеха)	\N	\N	\N	\N	2025-07-25 23:42:38.751+03	2025-07-25 23:42:38.751+03	\N	\N
124	69	game_reward	18	Награда за игру gemfever (25% успеха)	\N	\N	\N	\N	2025-07-25 23:42:38.753+03	2025-07-25 23:42:38.753+03	\N	\N
126	69	game_reward	18	Награда за игру gemfever (25% успеха)	\N	\N	\N	\N	2025-07-25 23:55:08.728+03	2025-07-25 23:55:08.729+03	\N	\N
125	69	game_reward	18	Награда за игру gemfever (25% успеха)	\N	\N	\N	\N	2025-07-25 23:55:08.732+03	2025-07-25 23:55:08.732+03	\N	\N
127	69	game_reward	18	Награда за игру gemfever (25% успеха)	\N	\N	\N	\N	2025-07-25 23:56:49.688+03	2025-07-25 23:56:49.688+03	\N	\N
128	69	game_reward	18	Награда за игру gemfever (25% успеха)	\N	\N	\N	\N	2025-07-25 23:56:49.689+03	2025-07-25 23:56:49.689+03	\N	\N
129	69	game_reward	18	Награда за игру gemfever (25% успеха)	\N	\N	\N	\N	2025-07-26 00:00:38.709+03	2025-07-26 00:00:38.709+03	\N	\N
130	69	game_reward	18	Награда за игру gemfever (25% успеха)	\N	\N	\N	\N	2025-07-26 00:00:38.711+03	2025-07-26 00:00:38.711+03	\N	\N
131	69	game_reward	18	Награда за игру gemfever (25% успеха)	\N	\N	\N	\N	2025-07-26 00:02:58.853+03	2025-07-26 00:02:58.853+03	\N	\N
132	69	game_reward	18	Награда за игру gemfever (25% успеха)	\N	\N	\N	\N	2025-07-26 00:02:58.855+03	2025-07-26 00:02:58.855+03	\N	\N
133	69	game_reward	18	Награда за игру gemfever (25% успеха)	\N	\N	\N	\N	2025-07-26 00:08:19.247+03	2025-07-26 00:08:19.247+03	\N	\N
134	69	game_reward	18	Награда за игру gemfever (25% успеха)	\N	\N	\N	\N	2025-07-26 00:08:19.252+03	2025-07-26 00:08:19.252+03	\N	\N
\.


--
-- Data for Name: UserItems; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."UserItems" (id, "userId", "itemId", "isEquipped", "acquiredAt", quantity, "createdAt", "updatedAt") FROM stdin;
54	54	10	f	2025-07-01 19:13:21.741+03	1	2025-07-01 19:13:21.741+03	2025-07-01 19:13:21.741+03
57	54	38	f	2025-07-01 19:13:49.053+03	1	2025-07-01 19:13:49.053+03	2025-07-01 19:13:49.053+03
58	54	18	t	2025-07-01 19:13:54.599+03	1	2025-07-01 19:13:54.599+03	2025-07-01 19:15:14.727+03
50	54	59	f	2025-07-01 19:10:18.18+03	1	2025-07-01 19:10:18.18+03	2025-07-01 19:15:33.077+03
56	54	14	f	2025-07-01 19:13:38.702+03	1	2025-07-01 19:13:38.702+03	2025-07-01 19:16:14.817+03
59	54	15	f	2025-07-01 19:18:22.646+03	1	2025-07-01 19:18:22.646+03	2025-07-01 19:18:22.646+03
60	54	36	f	2025-07-01 19:18:53.273+03	1	2025-07-01 19:18:53.273+03	2025-07-01 19:18:53.273+03
61	54	11	f	2025-07-01 19:19:40.761+03	1	2025-07-01 19:19:40.761+03	2025-07-01 19:19:40.761+03
62	54	13	f	2025-07-01 19:19:50.356+03	1	2025-07-01 19:19:50.356+03	2025-07-01 19:19:50.356+03
63	54	30	f	2025-07-01 19:22:26.957+03	1	2025-07-01 19:22:26.958+03	2025-07-01 19:22:26.958+03
64	54	34	f	2025-07-01 19:30:28.247+03	3	2025-07-01 19:30:28.248+03	2025-07-01 19:30:32.117+03
53	54	60	f	2025-07-01 19:13:13.999+03	1	2025-07-01 19:13:13.999+03	2025-07-01 19:31:10.424+03
55	54	16	f	2025-07-01 19:13:29.074+03	1	2025-07-01 19:13:29.074+03	2025-07-01 19:35:38.149+03
48	54	57	f	2025-07-01 19:04:21.203+03	1	2025-07-01 19:04:21.203+03	2025-07-01 19:06:57.516+03
46	54	56	t	2025-07-01 18:53:24.445+03	2	2025-07-01 18:53:24.445+03	2025-07-01 19:35:38.379+03
49	54	58	f	2025-07-01 19:06:33.92+03	1	2025-07-01 19:06:33.921+03	2025-07-01 19:10:28.948+03
51	54	40	f	2025-07-01 19:10:55.965+03	1	2025-07-01 19:10:55.965+03	2025-07-01 19:10:55.965+03
52	54	39	f	2025-07-01 19:11:03.36+03	1	2025-07-01 19:11:03.36+03	2025-07-01 19:11:03.36+03
\.


--
-- Data for Name: Users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Users" (id, "telegramId", username, avatar, coins, level, experience, language, "createdAt", "updatedAt", donate_coins, "canReceiveTrades", "referralCode", "referredBy", "totalReferralEarnings", "lastReferralPayoutDate", "lastTyperGame", "lastMatchGame", "isBanned", "banReason", "bannedAt", "bannedBy", "banExpiresAt", "lastClaimed", "lastGemFeverGame", "hasSeenWelcomeModal", role) FROM stdin;
17	12345678	test_user	https://t.me/i/userpic/320/default.jpg	100	1	0	ru	2025-05-29 17:08:47.327+03	2025-06-01 15:14:47.393+03	10	t	\N	\N	0	\N	\N	\N	f	\N	\N	\N	\N	\N	\N	f	user
68	5938103960	reytovacyber	https://t.me/i/userpic/320/cx9HV9IBWjT4kc6FAYY8KGxT6weLZNxRST1-gdok1ym3n3TkUMhyP1nHrbzpT6Zz.svg	150	1	0	ru	2025-07-20 22:26:57.788+03	2025-07-20 22:27:04.005+03	10	t	E501F92B	66	0	\N	\N	\N	f	\N	\N	\N	\N	\N	\N	t	user
54	1487183625	Dbarbashev	https://t.me/i/userpic/320/WWCwhm0ZyQmcQAJijR2Zqnh40qbi1B6HpNtZ4WYpqZM.svg	520	1	0	ru	2025-07-01 12:10:37.29+03	2025-07-24 11:01:03.551+03	10	t	8A285046	\N	0	\N	2025-07-01 12:11:49.575+03	2025-07-01 12:15:47.654+03	f	\N	\N	\N	\N	2025-07-01 18:54:14.248+03	2025-07-01 12:14:39.152+03	t	user
66	1072722982	h8glitz	https://t.me/i/userpic/320/S6kmpdnv86BnW6TROrhwJmZX1cz3aRzbn6A6nZq4u8E.svg	120	1	0	ru	2025-07-17 02:01:47.468+03	2025-07-24 12:37:19.89+03	150	t	B184DE32	\N	0	\N	\N	\N	f	\N	\N	\N	\N	2025-07-24 11:58:39.448+03	\N	t	admin
69	1357706213	apxfis	https://t.me/i/userpic/320/z4E0COyR3YWDlql1NoAyRTijpLBhTuZUUKwaovOSzLY.svg	2243	1	0	ru	2025-07-25 15:05:38.58+03	2025-07-26 19:01:38.701+03	1000	f	09CAB3A5	\N	0	\N	2025-07-25 15:06:31.851+03	2025-07-09 01:06:31.851+03	f	\N	\N	\N	\N	2025-07-26 19:01:38.7+03	2025-07-26 00:08:19.249+03	t	user
\.


--
-- Name: BrandInvites_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."BrandInvites_id_seq"', 23, true);


--
-- Name: BrandMembers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."BrandMembers_id_seq"', 59, true);


--
-- Name: Brands_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Brands_id_seq"', 51, true);


--
-- Name: Comments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Comments_id_seq"', 71, true);


--
-- Name: Exchanges_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Exchanges_id_seq"', 1, false);


--
-- Name: ItemHistories_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."ItemHistories_id_seq"', 365, true);


--
-- Name: Items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Items_id_seq"', 60, true);


--
-- Name: NewsNoApproves_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."NewsNoApproves_id_seq"', 12, true);


--
-- Name: NewsViews_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."NewsViews_id_seq"', 52, true);


--
-- Name: News_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."News_id_seq"', 10, true);


--
-- Name: Referrals_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Referrals_id_seq"', 2, true);


--
-- Name: Shops_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Shops_id_seq"', 54, true);


--
-- Name: ShowParticipations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."ShowParticipations_id_seq"', 8, true);


--
-- Name: ShowStages_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."ShowStages_id_seq"', 10, true);


--
-- Name: Shows_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Shows_id_seq"', 2, true);


--
-- Name: TradeItems_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."TradeItems_id_seq"', 120, true);


--
-- Name: Trades_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Trades_id_seq"', 60, true);


--
-- Name: Transactions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Transactions_id_seq"', 134, true);


--
-- Name: UserItems_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."UserItems_id_seq"', 65, true);


--
-- Name: Users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Users_id_seq"', 69, true);


--
-- Name: BrandInvites BrandInvites_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."BrandInvites"
    ADD CONSTRAINT "BrandInvites_pkey" PRIMARY KEY (id);


--
-- Name: BrandMembers BrandMembers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."BrandMembers"
    ADD CONSTRAINT "BrandMembers_pkey" PRIMARY KEY (id);


--
-- Name: BrandMembers BrandMembers_userId_brandId_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."BrandMembers"
    ADD CONSTRAINT "BrandMembers_userId_brandId_key" UNIQUE ("userId", "brandId");


--
-- Name: Brands Brands_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Brands"
    ADD CONSTRAINT "Brands_name_key" UNIQUE (name);


--
-- Name: Brands Brands_name_key1; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Brands"
    ADD CONSTRAINT "Brands_name_key1" UNIQUE (name);


--
-- Name: Brands Brands_name_key2; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Brands"
    ADD CONSTRAINT "Brands_name_key2" UNIQUE (name);


--
-- Name: Brands Brands_name_key3; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Brands"
    ADD CONSTRAINT "Brands_name_key3" UNIQUE (name);


--
-- Name: Brands Brands_name_key4; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Brands"
    ADD CONSTRAINT "Brands_name_key4" UNIQUE (name);


--
-- Name: Brands Brands_name_key5; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Brands"
    ADD CONSTRAINT "Brands_name_key5" UNIQUE (name);


--
-- Name: Brands Brands_name_key6; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Brands"
    ADD CONSTRAINT "Brands_name_key6" UNIQUE (name);


--
-- Name: Brands Brands_name_key7; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Brands"
    ADD CONSTRAINT "Brands_name_key7" UNIQUE (name);


--
-- Name: Brands Brands_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Brands"
    ADD CONSTRAINT "Brands_pkey" PRIMARY KEY (id);


--
-- Name: Comments Comments_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Comments"
    ADD CONSTRAINT "Comments_pkey" PRIMARY KEY (id);


--
-- Name: Exchanges Exchanges_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Exchanges"
    ADD CONSTRAINT "Exchanges_pkey" PRIMARY KEY (id);


--
-- Name: ItemHistories ItemHistories_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ItemHistories"
    ADD CONSTRAINT "ItemHistories_pkey" PRIMARY KEY (id);


--
-- Name: Items Items_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Items"
    ADD CONSTRAINT "Items_name_key" UNIQUE (name);


--
-- Name: Items Items_name_key1; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Items"
    ADD CONSTRAINT "Items_name_key1" UNIQUE (name);


--
-- Name: Items Items_name_unique; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Items"
    ADD CONSTRAINT "Items_name_unique" UNIQUE (name);


--
-- Name: Items Items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Items"
    ADD CONSTRAINT "Items_pkey" PRIMARY KEY (id);


--
-- Name: NewsLikes NewsLikes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."NewsLikes"
    ADD CONSTRAINT "NewsLikes_pkey" PRIMARY KEY ("newsId", "userId");


--
-- Name: NewsNoApproves NewsNoApproves_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."NewsNoApproves"
    ADD CONSTRAINT "NewsNoApproves_pkey" PRIMARY KEY (id);


--
-- Name: NewsViews NewsViews_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."NewsViews"
    ADD CONSTRAINT "NewsViews_pkey" PRIMARY KEY (id);


--
-- Name: News News_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."News"
    ADD CONSTRAINT "News_pkey" PRIMARY KEY (id);


--
-- Name: Referrals Referrals_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Referrals"
    ADD CONSTRAINT "Referrals_pkey" PRIMARY KEY (id);


--
-- Name: SequelizeMeta SequelizeMeta_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."SequelizeMeta"
    ADD CONSTRAINT "SequelizeMeta_pkey" PRIMARY KEY (name);


--
-- Name: Shop Shops_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Shop"
    ADD CONSTRAINT "Shops_pkey" PRIMARY KEY (id);


--
-- Name: ShowParticipations ShowParticipations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ShowParticipations"
    ADD CONSTRAINT "ShowParticipations_pkey" PRIMARY KEY (id);


--
-- Name: ShowStages ShowStages_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ShowStages"
    ADD CONSTRAINT "ShowStages_pkey" PRIMARY KEY (id);


--
-- Name: Shows Shows_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Shows"
    ADD CONSTRAINT "Shows_pkey" PRIMARY KEY (id);


--
-- Name: TradeItems TradeItems_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."TradeItems"
    ADD CONSTRAINT "TradeItems_pkey" PRIMARY KEY (id);


--
-- Name: Trades Trades_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Trades"
    ADD CONSTRAINT "Trades_pkey" PRIMARY KEY (id);


--
-- Name: Transactions Transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Transactions"
    ADD CONSTRAINT "Transactions_pkey" PRIMARY KEY (id);


--
-- Name: UserItems UserItems_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."UserItems"
    ADD CONSTRAINT "UserItems_pkey" PRIMARY KEY (id);


--
-- Name: UserItems UserItems_userId_itemId_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."UserItems"
    ADD CONSTRAINT "UserItems_userId_itemId_key" UNIQUE ("userId", "itemId");


--
-- Name: Users Users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Users"
    ADD CONSTRAINT "Users_pkey" PRIMARY KEY (id);


--
-- Name: Users Users_referralCode_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Users"
    ADD CONSTRAINT "Users_referralCode_key" UNIQUE ("referralCode");


--
-- Name: Users Users_referralCode_key1; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Users"
    ADD CONSTRAINT "Users_referralCode_key1" UNIQUE ("referralCode");


--
-- Name: Users Users_referralCode_key2; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Users"
    ADD CONSTRAINT "Users_referralCode_key2" UNIQUE ("referralCode");


--
-- Name: Users Users_telegramId_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Users"
    ADD CONSTRAINT "Users_telegramId_key" UNIQUE ("telegramId");


--
-- Name: Users Users_telegramId_key1; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Users"
    ADD CONSTRAINT "Users_telegramId_key1" UNIQUE ("telegramId");


--
-- Name: Users Users_telegramId_key2; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Users"
    ADD CONSTRAINT "Users_telegramId_key2" UNIQUE ("telegramId");


--
-- Name: Users Users_telegramId_key3; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Users"
    ADD CONSTRAINT "Users_telegramId_key3" UNIQUE ("telegramId");


--
-- Name: Users Users_telegramId_key4; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Users"
    ADD CONSTRAINT "Users_telegramId_key4" UNIQUE ("telegramId");


--
-- Name: Users Users_telegramId_key5; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Users"
    ADD CONSTRAINT "Users_telegramId_key5" UNIQUE ("telegramId");


--
-- Name: Users Users_telegramId_key6; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Users"
    ADD CONSTRAINT "Users_telegramId_key6" UNIQUE ("telegramId");


--
-- Name: Users Users_telegramId_key7; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Users"
    ADD CONSTRAINT "Users_telegramId_key7" UNIQUE ("telegramId");


--
-- Name: Users Users_username_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Users"
    ADD CONSTRAINT "Users_username_key" UNIQUE (username);


--
-- Name: Users Users_username_key1; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Users"
    ADD CONSTRAINT "Users_username_key1" UNIQUE (username);


--
-- Name: Users Users_username_key2; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Users"
    ADD CONSTRAINT "Users_username_key2" UNIQUE (username);


--
-- Name: Users Users_username_key3; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Users"
    ADD CONSTRAINT "Users_username_key3" UNIQUE (username);


--
-- Name: Users Users_username_key4; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Users"
    ADD CONSTRAINT "Users_username_key4" UNIQUE (username);


--
-- Name: Users Users_username_key5; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Users"
    ADD CONSTRAINT "Users_username_key5" UNIQUE (username);


--
-- Name: Users Users_username_key6; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Users"
    ADD CONSTRAINT "Users_username_key6" UNIQUE (username);


--
-- Name: Users Users_username_key7; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Users"
    ADD CONSTRAINT "Users_username_key7" UNIQUE (username);


--
-- Name: comments_duplicate_prevention_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX comments_duplicate_prevention_idx ON public."Comments" USING btree ("newsId", "userId", content, "parentId", "createdAt");


--
-- Name: comments_user_news_time_idx; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX comments_user_news_time_idx ON public."Comments" USING btree ("userId", "newsId", "createdAt");


--
-- Name: idx_transactions_telegram_payment_charge_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX idx_transactions_telegram_payment_charge_id ON public."Transactions" USING btree ("telegramPaymentChargeId") WHERE ("telegramPaymentChargeId" IS NOT NULL);


--
-- Name: news_likes_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX news_likes_user_id ON public."NewsLikes" USING btree ("userId");


--
-- Name: news_views_news_id_user_id_ip_address; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX news_views_news_id_user_id_ip_address ON public."NewsViews" USING btree ("newsId", "userId", "ipAddress");


--
-- Name: participation_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX participation_status ON public."ShowParticipations" USING btree (status);


--
-- Name: referrals_referred_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX referrals_referred_user_id ON public."Referrals" USING btree ("referredUserId");


--
-- Name: referrals_referrer_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX referrals_referrer_id ON public."Referrals" USING btree ("referrerId");


--
-- Name: referrals_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX referrals_status ON public."Referrals" USING btree (status);


--
-- Name: shops_is_active; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX shops_is_active ON public."Shop" USING btree ("isActive");


--
-- Name: shops_item_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX shops_item_id ON public."Shop" USING btree ("itemId");


--
-- Name: shops_item_id_is_active; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX shops_item_id_is_active ON public."Shop" USING btree ("itemId", "isActive");


--
-- Name: shops_price_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX shops_price_type ON public."Shop" USING btree ("priceType");


--
-- Name: shops_sort_order; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX shops_sort_order ON public."Shop" USING btree ("sortOrder");


--
-- Name: show_participations_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX show_participations_status ON public."ShowParticipations" USING btree (status);


--
-- Name: show_participations_user_id_show_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX show_participations_user_id_show_id ON public."ShowParticipations" USING btree ("userId", "showId");


--
-- Name: show_stage_unique; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX show_stage_unique ON public."ShowStages" USING btree ("showId", "stageNumber");


--
-- Name: show_stages_show_id_stage_number; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX show_stages_show_id_stage_number ON public."ShowStages" USING btree ("showId", "stageNumber");


--
-- Name: unique_referred_user; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX unique_referred_user ON public."Referrals" USING btree ("referredUserId");


--
-- Name: user_show_participation; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX user_show_participation ON public."ShowParticipations" USING btree ("userId", "showId");


--
-- Name: BrandInvites BrandInvites_brandId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."BrandInvites"
    ADD CONSTRAINT "BrandInvites_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES public."Brands"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: BrandInvites BrandInvites_inviterId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."BrandInvites"
    ADD CONSTRAINT "BrandInvites_inviterId_fkey" FOREIGN KEY ("inviterId") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: BrandInvites BrandInvites_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."BrandInvites"
    ADD CONSTRAINT "BrandInvites_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: BrandMembers BrandMembers_brandId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."BrandMembers"
    ADD CONSTRAINT "BrandMembers_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES public."Brands"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: BrandMembers BrandMembers_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."BrandMembers"
    ADD CONSTRAINT "BrandMembers_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Comments Comments_newsId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Comments"
    ADD CONSTRAINT "Comments_newsId_fkey" FOREIGN KEY ("newsId") REFERENCES public."News"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Comments Comments_parentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Comments"
    ADD CONSTRAINT "Comments_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES public."Comments"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Comments Comments_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Comments"
    ADD CONSTRAINT "Comments_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Exchanges Exchanges_itemId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Exchanges"
    ADD CONSTRAINT "Exchanges_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES public."Items"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Exchanges Exchanges_sellerId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Exchanges"
    ADD CONSTRAINT "Exchanges_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ItemHistories ItemHistories_itemId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ItemHistories"
    ADD CONSTRAINT "ItemHistories_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES public."Items"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ItemHistories ItemHistories_relatedItemId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ItemHistories"
    ADD CONSTRAINT "ItemHistories_relatedItemId_fkey" FOREIGN KEY ("relatedItemId") REFERENCES public."Items"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ItemHistories ItemHistories_relatedUserId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ItemHistories"
    ADD CONSTRAINT "ItemHistories_relatedUserId_fkey" FOREIGN KEY ("relatedUserId") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ItemHistories ItemHistories_transactionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ItemHistories"
    ADD CONSTRAINT "ItemHistories_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES public."Transactions"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ItemHistories ItemHistories_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ItemHistories"
    ADD CONSTRAINT "ItemHistories_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: NewsLikes NewsLikes_newsId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."NewsLikes"
    ADD CONSTRAINT "NewsLikes_newsId_fkey" FOREIGN KEY ("newsId") REFERENCES public."News"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: NewsLikes NewsLikes_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."NewsLikes"
    ADD CONSTRAINT "NewsLikes_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: NewsNoApproves NewsNoApproves_brandId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."NewsNoApproves"
    ADD CONSTRAINT "NewsNoApproves_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES public."Brands"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: NewsNoApproves NewsNoApproves_createdBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."NewsNoApproves"
    ADD CONSTRAINT "NewsNoApproves_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: NewsViews NewsViews_newsId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."NewsViews"
    ADD CONSTRAINT "NewsViews_newsId_fkey" FOREIGN KEY ("newsId") REFERENCES public."News"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: NewsViews NewsViews_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."NewsViews"
    ADD CONSTRAINT "NewsViews_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: News News_brandId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."News"
    ADD CONSTRAINT "News_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES public."Brands"(id) ON UPDATE CASCADE;


--
-- Name: News News_createdBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."News"
    ADD CONSTRAINT "News_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Referrals Referrals_referredUserId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Referrals"
    ADD CONSTRAINT "Referrals_referredUserId_fkey" FOREIGN KEY ("referredUserId") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Referrals Referrals_referrerId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Referrals"
    ADD CONSTRAINT "Referrals_referrerId_fkey" FOREIGN KEY ("referrerId") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Shop Shops_itemId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Shop"
    ADD CONSTRAINT "Shops_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES public."Items"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ShowParticipations ShowParticipations_showId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ShowParticipations"
    ADD CONSTRAINT "ShowParticipations_showId_fkey" FOREIGN KEY ("showId") REFERENCES public."Shows"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ShowParticipations ShowParticipations_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ShowParticipations"
    ADD CONSTRAINT "ShowParticipations_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ShowStages ShowStages_showId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ShowStages"
    ADD CONSTRAINT "ShowStages_showId_fkey" FOREIGN KEY ("showId") REFERENCES public."Shows"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: TradeItems TradeItems_tradeId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."TradeItems"
    ADD CONSTRAINT "TradeItems_tradeId_fkey" FOREIGN KEY ("tradeId") REFERENCES public."Trades"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: TradeItems TradeItems_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."TradeItems"
    ADD CONSTRAINT "TradeItems_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: TradeItems TradeItems_userItemId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."TradeItems"
    ADD CONSTRAINT "TradeItems_userItemId_fkey" FOREIGN KEY ("userItemId") REFERENCES public."UserItems"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Trades Trades_initiatorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Trades"
    ADD CONSTRAINT "Trades_initiatorId_fkey" FOREIGN KEY ("initiatorId") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Trades Trades_receiverId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Trades"
    ADD CONSTRAINT "Trades_receiverId_fkey" FOREIGN KEY ("receiverId") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Transactions Transactions_brandId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Transactions"
    ADD CONSTRAINT "Transactions_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES public."Brands"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Transactions Transactions_itemId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Transactions"
    ADD CONSTRAINT "Transactions_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES public."Items"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Transactions Transactions_targetUserId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Transactions"
    ADD CONSTRAINT "Transactions_targetUserId_fkey" FOREIGN KEY ("targetUserId") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Transactions Transactions_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Transactions"
    ADD CONSTRAINT "Transactions_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: UserItems UserItems_itemId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."UserItems"
    ADD CONSTRAINT "UserItems_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES public."Items"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: UserItems UserItems_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."UserItems"
    ADD CONSTRAINT "UserItems_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Users Users_referredBy_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Users"
    ADD CONSTRAINT "Users_referredBy_fkey" FOREIGN KEY ("referredBy") REFERENCES public."Users"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- PostgreSQL database dump complete
--

