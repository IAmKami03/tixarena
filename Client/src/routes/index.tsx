import ErrorBoundary from "@/components/error-boundary";
import SuspenseUI from "@/components/ui/suspense-ui";
import { createBrowserRouter } from "react-router";
import { type RouteObject } from "react-router";
import RootLayout from "./root/layout";
import MainLayout from "./main/layout";
import AuthLayout from "./auth/layout";


const routes = [
    {
        path: "/",
        Component: RootLayout,
        ErrorBoundary: ErrorBoundary,
        handle: {
            seo: {
                title: "TixArena",
                description: "Event management platform for organizers and attendees.",

            }
        },
        hydrateFallbackElement: <SuspenseUI />,
        children: [
            {
                Component: MainLayout,
                children: [
                    {
                        index: true,
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/main/home");
                            return { Component };
                        }
                    },
                    {
                        path: "explore",
                        handle: {
                            seo: {
                                title: "Explore events",
                                description: "Discover concerts, conferences, parties and more happening near you.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/main/explore");
                            return { Component };
                        }
                    },
                    {
                        path: "tickets",
                        handle: {
                            seo: {
                                title: "My tickets",
                                description: "View and manage your event tickets.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/main/tickets");
                            const { withAuth } = await import("@/lib/with-auth");
                            return { Component: withAuth(Component) };
                        }
                    },
                    {
                        path: "saved-events",
                        handle: {
                            seo: {
                                title: "Saved events",
                                description: "Events you've saved to come back to.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/main/saved-events");
                            const { withAuth } = await import("@/lib/with-auth");
                            return { Component: withAuth(Component) };
                        }
                    },
                    {
                        path: "account",
                        handle: {
                            seo: {
                                title: "Profile & Settings",
                                description: "Update your details, passwords, and how we reach you.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/main/account");
                            const { withAuth } = await import("@/lib/with-auth");
                            return { Component: withAuth(Component) };
                        }
                    },
                    {
                        path: "track-tickets",
                        handle: {
                            seo: {
                                title: "Find your tickets",
                                description: "Look up a ticket bought or reserved without an account.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/main/track-tickets");
                            return { Component };
                        }
                    },
                    {
                        path: "events/:slug",
                        handle: {
                            seo: {
                                title: "Event details",
                                description: "Everything you need to know before you go.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/main/event-details");
                            return { Component };
                        }
                    },
                    {
                        path: "about",
                        handle: {
                            seo: {
                                title: "About",
                                description: "We're fixing how Nigeria buys tickets.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/main/about");
                            return { Component };
                        }
                    },
                    {
                        path: "contact",
                        handle: {
                            seo: {
                                title: "Contact",
                                description: "Get in touch with the TixArena team.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/main/contact");
                            return { Component };
                        }
                    },
                    {
                        path: "for-organizers",
                        handle: {
                            seo: {
                                title: "For Organizers",
                                description: "Sell tickets, get paid, no stress — everything you need to run an event, in one dashboard.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/main/for-organizers");
                            return { Component };
                        }
                    },
                    {
                        path: "terms",
                        handle: {
                            seo: {
                                title: "Terms of Service",
                                description: "The terms that govern using TixArena.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/main/terms");
                            return { Component };
                        }
                    },
                    {
                        path: "privacy",
                        handle: {
                            seo: {
                                title: "Privacy Policy",
                                description: "How TixArena collects, uses, and protects your data.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/main/privacy");
                            return { Component };
                        }
                    },
                    {
                        path: "checkout",
                        handle: {
                            seo: {
                                title: "Checkout",
                                description: "Complete your ticket purchase.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/main/checkout");
                            return { Component };
                        }
                    },
                    {
                        // Paystack's redirect target after payment (see
                        // callbackUrl in initializeCheckout, ticket.controller.ts).
                        // Did not exist before — Paystack was redirecting here
                        // and hitting a 404.
                        path: "checkout/callback",
                        handle: {
                            seo: {
                                title: "Confirming payment",
                                description: "Confirming your payment with Paystack.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/main/checkout/callback");
                            return { Component };
                        }
                    },
                    {
                        path: "checkout/success",
                        handle: {
                            seo: {
                                title: "You're in!",
                                description: "Your tickets are confirmed.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/main/checkout/success");
                            return { Component };
                        }
                    }
                ]
            },
            {
                path: "auth",
                Component: AuthLayout,
                children: [
                    {
                        path: "register",
                        handle: {
                            seo: {
                                title: "Create account",
                                description: "Sign up for an account.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/auth/register");
                            return { Component };
                        }
                    },
                    {
                        // Not part of the original designs — register() creates an
                        // unverified account and login() rejects unverified users,
                        // so this screen is what actually completes signup.
                        path: "verify-email",
                        handle: {
                            seo: {
                                title: "Verify your email",
                                description: "Enter the code we sent you to verify your account.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/auth/verify-email");
                            return { Component };
                        }
                    },
                    {
                        path: "resend-verification",
                        handle: {
                            seo: { title: "Verify your email", description: "Get a fresh verification code sent to your inbox." }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/auth/resend-verification");
                            return { Component };
                        }
                    },
                    {
                        path: "login",
                        handle: {
                            seo: {
                                title: "Sign in",
                                description: "Sign in to keep your tickets and saved events in one place.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/auth/login");
                            return { Component };
                        }
                    },
                    {
                        path: "forgot-password",
                        handle: {
                            seo: {
                                title: "Reset password",
                                description: "Get a code to reset your password.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/auth/forgot-password");
                            return { Component };
                        }
                    },
                    {
                        path: "verify-reset-code",
                        handle: {
                            seo: {
                                title: "Enter your code",
                                description: "Enter the code we sent you to continue resetting your password.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/auth/verify-reset-code");
                            return { Component };
                        }
                    },
                    {
                        path: "reset-password",
                        handle: {
                            seo: {
                                title: "Set a new password",
                                description: "Choose a new password for your account.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/auth/reset-password");
                            return { Component };
                        }
                    },
                ],
            },
            {
                path: "organizer/auth",
                lazy: async () => {
                    const { default: Component } = await import("@/routes/organizer/auth/layout");
                    return { Component };
                },
                children: [
                    {
                        path: "register",
                        handle: {
                            seo: {
                                title: "Sell tickets with TixArena",
                                description: "Create an organizer account and start selling tickets.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/organizer/auth/register");
                            return { Component };
                        }
                    },
                    {
                        path: "verify-email",
                        handle: {
                            seo: {
                                title: "Verify your email",
                                description: "Enter the code we sent you to verify your organizer account.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/organizer/auth/verify-email");
                            return { Component };
                        }
                    },
                    {
                        path: "resend-verification",
                        handle: {
                            seo: { title: "Verify your email", description: "Get a fresh verification code sent to your inbox." }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/organizer/auth/resend-verification");
                            return { Component };
                        }
                    },
                    {
                        path: "login",
                        handle: {
                            seo: {
                                title: "Organizer sign in",
                                description: "Sign in to manage your events on TixArena.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/organizer/auth/login");
                            return { Component };
                        }
                    },
                    {
                        path: "forgot-password",
                        handle: {
                            seo: {
                                title: "Reset password",
                                description: "Get a code to reset your organizer account password.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/organizer/auth/forgot-password");
                            return { Component };
                        }
                    },
                    {
                        path: "verify-reset-code",
                        handle: {
                            seo: {
                                title: "Enter your code",
                                description: "Enter the code we sent you to continue resetting your password.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/organizer/auth/verify-reset-code");
                            return { Component };
                        }
                    },
                    {
                        path: "reset-password",
                        handle: {
                            seo: {
                                title: "Set a new password",
                                description: "Choose a new password for your organizer account.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/organizer/auth/reset-password");
                            return { Component };
                        }
                    },
                ],
            },
            {
                path: "organizer/onboarding",
                lazy: async () => {
                    const { default: Component } = await import("@/routes/organizer/onboarding/layout");
                    return { Component };
                },
                children: [
                    {
                        index: true,
                        lazy: async () => {
                            const { Navigate } = await import("react-router");
                            return { Component: () => <Navigate to="organization" replace /> };
                        }
                    },
                    {
                        path: "organization",
                        handle: {
                            seo: {
                                title: "About your organization",
                                description: "Tell us about your organization to start selling tickets.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/organizer/onboarding/organization");
                            return { Component };
                        }
                    },
                    {
                        path: "bank",
                        handle: {
                            seo: {
                                title: "Bank account",
                                description: "Add your bank account for payouts.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/organizer/onboarding/bank");
                            return { Component };
                        }
                    },
                    {
                        path: "verification",
                        handle: {
                            seo: {
                                title: "Verification documents",
                                description: "Upload your organization's verification documents.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/organizer/onboarding/verification");
                            return { Component };
                        }
                    },
                    {
                        path: "review",
                        handle: {
                            seo: {
                                title: "Review & submit",
                                description: "Review your organizer details before submitting for approval.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/organizer/onboarding/review");
                            return { Component };
                        }
                    },
                ],
            },
            {
                path: "organizer/onboarding/success",
                handle: {
                    seo: {
                        title: "You're all set!",
                        description: "Your organizer account is under review.",
                    }
                },
                lazy: async () => {
                    const { default: Component } = await import("@/routes/organizer/onboarding/success");
                    return { Component };
                }
            },
            {
                path: "organizer",
                lazy: async () => {
                    const { default: Component } = await import("@/routes/organizer/layout");
                    return { Component };
                },
                children: [
                    {
                        index: true,
                        handle: {
                            seo: {
                                title: "Overview",
                                description: "Your events dashboard.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/organizer/overview");
                            return { Component };
                        }
                    },
                    {
                        path: "events",
                        handle: {
                            seo: {
                                title: "Your events",
                                description: "Manage your events.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/organizer/events");
                            return { Component };
                        }
                    },
                    {
                        path: "events/:id/lineup",
                        handle: {
                            seo: {
                                title: "Manage lineup",
                                description: "Manage the artist/speaker lineup for this event.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/organizer/events/lineup");
                            return { Component };
                        }
                    },
                    {
                        // Brand-new event — no id anywhere in the URL, since none
                        // exists yet. Same layout + step components as the
                        // "event/:eventId" tree below; see wizard-paths.ts for how
                        // the steps tell the two trees apart.
                        path: "events/create",
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/organizer/events/create/layout");
                            return { Component };
                        },
                        children: [
                            {
                                index: true,
                                lazy: async () => {
                                    const { Navigate } = await import("react-router");
                                    return { Component: () => <Navigate to="type" replace /> };
                                }
                            },
                            {
                                path: "type",
                                lazy: async () => {
                                    const { default: Component } = await import("@/routes/organizer/events/create/steps/type-step");
                                    return { Component };
                                }
                            },
                            {
                                path: "basic",
                                lazy: async () => {
                                    const { default: Component } = await import("@/routes/organizer/events/create/steps/basic-step");
                                    return { Component };
                                }
                            },
                            {
                                path: "location",
                                lazy: async () => {
                                    const { default: Component } = await import("@/routes/organizer/events/create/steps/location-step");
                                    return { Component };
                                }
                            },
                            {
                                path: "tickets",
                                lazy: async () => {
                                    const { default: Component } = await import("@/routes/organizer/events/create/steps/tickets-step");
                                    return { Component };
                                }
                            },
                            {
                                path: "details",
                                lazy: async () => {
                                    const { default: Component } = await import("@/routes/organizer/events/create/steps/details-step");
                                    return { Component };
                                }
                            },
                            {
                                path: "review",
                                lazy: async () => {
                                    const { default: Component } = await import("@/routes/organizer/events/create/steps/review-step");
                                    return { Component };
                                }
                            },
                        ],
                    },
                    {
                        // Resuming/fixing an already-created event (draft or
                        // rejected) — a real Mongo _id. Identical children to
                        // "events/create" above.
                        path: "event/:eventId",
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/organizer/events/create/layout");
                            return { Component };
                        },
                        children: [
                            {
                                index: true,
                                lazy: async () => {
                                    const { Navigate } = await import("react-router");
                                    return { Component: () => <Navigate to="type" replace /> };
                                }
                            },
                            {
                                path: "type",
                                lazy: async () => {
                                    const { default: Component } = await import("@/routes/organizer/events/create/steps/type-step");
                                    return { Component };
                                }
                            },
                            {
                                path: "basic",
                                lazy: async () => {
                                    const { default: Component } = await import("@/routes/organizer/events/create/steps/basic-step");
                                    return { Component };
                                }
                            },
                            {
                                path: "location",
                                lazy: async () => {
                                    const { default: Component } = await import("@/routes/organizer/events/create/steps/location-step");
                                    return { Component };
                                }
                            },
                            {
                                path: "tickets",
                                lazy: async () => {
                                    const { default: Component } = await import("@/routes/organizer/events/create/steps/tickets-step");
                                    return { Component };
                                }
                            },
                            {
                                path: "details",
                                lazy: async () => {
                                    const { default: Component } = await import("@/routes/organizer/events/create/steps/details-step");
                                    return { Component };
                                }
                            },
                            {
                                path: "review",
                                lazy: async () => {
                                    const { default: Component } = await import("@/routes/organizer/events/create/steps/review-step");
                                    return { Component };
                                }
                            },
                        ],
                    },
                    {
                        path: "events/:id",
                        handle: {
                            seo: {
                                title: "Event details",
                                description: "Manage this event.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/organizer/events/detail");
                            return { Component };
                        }
                    },
                    {
                        path: "attendees",
                        handle: {
                            seo: {
                                title: "Attendees",
                                description: "See who's coming to each event and report the guest list.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/organizer/attendees");
                            return { Component };
                        }
                    },
                    {
                        path: "check-in",
                        handle: {
                            seo: {
                                title: "Check-in",
                                description: "Scan tickets at the door, fast, even offline.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/organizer/check-in");
                            return { Component };
                        }
                    },
                    {
                        path: "payouts",
                        handle: {
                            seo: {
                                title: "Payouts",
                                description: "Track what you've earned and when it lands in your account.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/organizer/payouts");
                            return { Component };
                        }
                    },
                    {
                        path: "promotions",
                        handle: {
                            seo: {
                                title: "Promotions",
                                description: "Promote an event for a featured spot and more reach.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/organizer/promotions");
                            return { Component };
                        }
                    },
                    {
                        path: "promotions/callback",
                        handle: {
                            seo: {
                                title: "Confirming payment",
                                description: "Confirming your promotion payment.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/organizer/promotions/callback");
                            return { Component };
                        }
                    },
                    {
                        path: "settings",
                        handle: {
                            seo: {
                                title: "Settings",
                                description: "Your organization profile, bank account and verification.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/organizer/settings");
                            return { Component };
                        }
                    },
                ],
            },
            {
                // Unauthenticated — sibling of "admin" below, not nested
                // under it, since admin/layout.tsx itself requires an
                // authenticated admin session and would redirect straight
                // back here.
                path: "admin/auth",
                lazy: async () => {
                    const { default: Component } = await import("@/routes/admin/auth/layout");
                    return { Component };
                },
                children: [
                    {
                        path: "login",
                        handle: {
                            seo: { title: "Admin sign in", description: "Sign in to the TixArena admin console." }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/admin/auth/login");
                            return { Component };
                        }
                    },
                    {
                        path: "accept-invite",
                        handle: {
                            seo: { title: "Set up your account", description: "Accept your invite to TixArena's admin console." }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/admin/auth/accept-invite");
                            return { Component };
                        }
                    },
                ],
            },
            {
                // Admin Console — separate route tree from "organizer" above
                // since it's a different role/shell entirely (see
                // components/admin/dashboard-shell.tsx). Only Overview
                // exists so far; more children get added here one section
                // at a time as each admin page is built.
                path: "admin",
                lazy: async () => {
                    const { default: Component } = await import("@/routes/admin/layout");
                    return { Component };
                },
                children: [
                    {
                        index: true,
                        handle: {
                            seo: {
                                title: "Admin overview",
                                description: "Platform-wide stats and what needs your attention.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/admin/overview");
                            return { Component };
                        }
                    },
                    {
                        path: "approvals",
                        handle: {
                            seo: {
                                title: "Approvals",
                                description: "Review events and organizers waiting to go live.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/admin/approvals");
                            return { Component };
                        }
                    },
                    {
                        path: "approvals/events/:id",
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/admin/approvals/event");
                            return { Component };
                        }
                    },
                    {
                        path: "approvals/organizers/:id",
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/admin/approvals/organizer");
                            return { Component };
                        }
                    },
                    {
                        path: "refunds",
                        handle: {
                            seo: {
                                title: "Refunds & dispute",
                                description: "Resolve refund requests and payment disputes.",
                            }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/admin/refunds");
                            return { Component };
                        }
                    },
                    {
                        path: "refunds/:id",
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/admin/refunds/request");
                            return { Component };
                        }
                    },
                    {
                        path: "events",
                        handle: {
                            seo: { title: "Manage events", description: "Every event on the platform." }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/admin/events");
                            return { Component };
                        }
                    },
                    {
                        path: "events/:id",
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/admin/events/detail");
                            return { Component };
                        }
                    },
                    {
                        path: "organizers",
                        handle: {
                            seo: { title: "Organizers", description: "Organizer accounts, verification status, and performance." }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/admin/organizers");
                            return { Component };
                        }
                    },
                    {
                        path: "organizers/:id",
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/admin/organizers/detail");
                            return { Component };
                        }
                    },
                    {
                        path: "users",
                        handle: {
                            seo: { title: "Users", description: "Attendee accounts across the platform." }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/admin/users");
                            return { Component };
                        }
                    },
                    {
                        path: "users/:id",
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/admin/users/detail");
                            return { Component };
                        }
                    },
                    {
                        path: "revenue",
                        handle: {
                            seo: { title: "Revenue", description: "Where TixArena's earnings come from, over time." }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/admin/revenue");
                            return { Component };
                        }
                    },
                    {
                        path: "payouts",
                        handle: {
                            seo: { title: "Payouts", description: "Money held in escrow and payouts due to organizers." }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/admin/payouts");
                            return { Component };
                        }
                    },
                    {
                        path: "reports",
                        handle: {
                            seo: { title: "Reports", description: "Flagged events and users, plus the full platform audit log." }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/admin/reports");
                            return { Component };
                        }
                    },
                    {
                        path: "reports/flags/events/:id",
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/admin/reports/flag-detail/event");
                            return { Component };
                        }
                    },
                    {
                        path: "reports/flags/organizers/:id",
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/admin/reports/flag-detail/organizer");
                            return { Component };
                        }
                    },
                    {
                        path: "settings",
                        handle: {
                            seo: { title: "Settings", description: "Commission, platform rules, and admin team." }
                        },
                        lazy: async () => {
                            const { default: Component } = await import("@/routes/admin/settings");
                            return { Component };
                        }
                    },
                ],
            },


        ]
    }
] satisfies RouteObject[];

export const router = createBrowserRouter(routes)
