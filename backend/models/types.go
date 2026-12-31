package models

import "time"

type User struct {
	ID             string   `json:"id"`
	TelegramHandle string   `json:"telegramHandle"`
	Nickname       string   `json:"nickname"`
	FullName       string   `json:"fullName"`
	AvatarURL      string   `json:"avatarUrl"`
	BannerURL      string   `json:"bannerUrl"`
	Country        string   `json:"country"`
	City           string   `json:"city"`
	Bio            string   `json:"bio"`
	Occupation     string   `json:"occupation"`
	Company        string   `json:"company"`
	AboutClub      string   `json:"aboutClub"`
	ClubOffers     []string `json:"clubOffers"`
	GithubURL      string   `json:"githubUrl"`
	Roles          []string `json:"roles"`
	Hobbies        []string `json:"hobbies"`
	Links          []string `json:"links"`
	ShowTelegram   bool     `json:"showTelegram"`
	JoinedAt       string   `json:"joinedAt"`
}

type Comment struct {
	ID         string  `json:"id"`
	AuthorID   string  `json:"authorId"`
	Text       string  `json:"text"`
	CreatedAt  string  `json:"createdAt"`
	ParentID   *string `json:"parentId,omitempty"`
	VotesCount int     `json:"votesCount"`
	Voted      bool    `json:"voted"`
}

type ArticleReaction struct {
	Emoji  string `json:"emoji"`
	UserID string `json:"userId"`
}

type ArticleBlock struct {
	ID      string `json:"id"`
	Type    string `json:"type"`
	Content string `json:"content"`
}

type Article struct {
	ID             string            `json:"id"`
	AuthorID       string            `json:"authorId"`
	CommunityID    *string           `json:"communityId,omitempty"`
	Audience       string            `json:"audience,omitempty"`
	Status         string            `json:"status,omitempty"`
	Tag            string            `json:"tag,omitempty"`
	Title          string            `json:"title"`
	Preview        string            `json:"preview"`
	Content        string            `json:"content"`
	Blocks         []ArticleBlock    `json:"blocks,omitempty"`
	CreatedAt      string            `json:"createdAt"`
	UpdatedAt      *string           `json:"updatedAt,omitempty"`
	Views          int               `json:"views"`
	CommentsCount  int               `json:"commentsCount"`
	BookmarksCount int               `json:"bookmarksCount"`
	Bookmarked     bool              `json:"bookmarked"`
	Comments       []Comment         `json:"comments,omitempty"`
	Reactions      []ArticleReaction `json:"reactions,omitempty"`
}

type Community struct {
	ID             string   `json:"id"`
	Name           string   `json:"name"`
	Description    string   `json:"description"`
	AboutShort     string   `json:"aboutShort"`
	CoverURL       string   `json:"coverUrl"`
	AvatarURL      string   `json:"avatarUrl"`
	CreatorID      string   `json:"creatorId"`
	AdminIDs       []string `json:"adminIds"`
	MemberIDs      []string `json:"memberIds"`
	BlockedUserIDs []string `json:"blockedUserIds"`
	CreatedAt      string   `json:"createdAt"`
}

type LeaderboardEntry struct {
	User         User `json:"user"`
	ArticleCount int  `json:"articleCount"`
}

type ArticlePage struct {
	Items   []*Article `json:"items"`
	HasMore bool       `json:"hasMore"`
}

type JoinResult struct {
	OK    bool   `json:"ok"`
	Error string `json:"error,omitempty"`
}

type AuthCodeRequest struct {
	TelegramHandle string `json:"telegramHandle"`
}

type AuthCodeVerify struct {
	TelegramHandle string `json:"telegramHandle"`
	Code           string `json:"code"`
}

type LoginResponse struct {
	User  User   `json:"user"`
	Token string `json:"token"`
}

type RegisterInput struct {
	TelegramHandle string   `json:"telegramHandle"`
	Nickname       string   `json:"nickname"`
	FullName       string   `json:"fullName"`
	AvatarURL      string   `json:"avatarUrl"`
	BannerURL      string   `json:"bannerUrl"`
	Country        string   `json:"country"`
	City           string   `json:"city"`
	Bio            string   `json:"bio"`
	Occupation     string   `json:"occupation"`
	Company        string   `json:"company"`
	AboutClub      string   `json:"aboutClub"`
	ClubOffers     []string `json:"clubOffers"`
	GithubURL      string   `json:"githubUrl"`
	Roles          []string `json:"roles"`
	Hobbies        []string `json:"hobbies"`
	Links          []string `json:"links"`
	ShowTelegram   *bool    `json:"showTelegram,omitempty"`
}

type CreateCommunityInput struct {
	Name        string `json:"name"`
	AboutShort  string `json:"aboutShort"`
	Description string `json:"description"`
	CoverURL    string `json:"coverUrl"`
	AvatarURL   string `json:"avatarUrl"`
}

type UpdateCommunityInput struct {
	Name        *string `json:"name,omitempty"`
	AboutShort  *string `json:"aboutShort,omitempty"`
	Description *string `json:"description,omitempty"`
	CoverURL    *string `json:"coverUrl,omitempty"`
	AvatarURL   *string `json:"avatarUrl,omitempty"`
}

type ModerateArticleInput struct {
	Status string `json:"status"`
}

type CreateArticleInput struct {
	CommunityID *string        `json:"communityId,omitempty"`
	Audience    string         `json:"audience,omitempty"`
	Status      string         `json:"status,omitempty"`
	Tag         string         `json:"tag,omitempty"`
	Title       string         `json:"title"`
	Preview     string         `json:"preview"`
	Blocks      []ArticleBlock `json:"blocks,omitempty"`
}

type UpdateArticleInput struct {
	Title    *string         `json:"title,omitempty"`
	Preview  *string         `json:"preview,omitempty"`
	Audience *string         `json:"audience,omitempty"`
	Status   *string         `json:"status,omitempty"`
	Tag      *string         `json:"tag,omitempty"`
	Blocks   *[]ArticleBlock `json:"blocks,omitempty"`
}

type UpdateProfileInput struct {
	FullName       *string   `json:"fullName,omitempty"`
	Nickname       *string   `json:"nickname,omitempty"`
	Bio            *string   `json:"bio,omitempty"`
	Country        *string   `json:"country,omitempty"`
	City           *string   `json:"city,omitempty"`
	Occupation     *string   `json:"occupation,omitempty"`
	Company        *string   `json:"company,omitempty"`
	AboutClub      *string   `json:"aboutClub,omitempty"`
	ClubOffers     *[]string `json:"clubOffers,omitempty"`
	Links          *[]string `json:"links,omitempty"`
	ShowTelegram   *bool     `json:"showTelegram,omitempty"`
	GithubURL      *string   `json:"githubUrl,omitempty"`
	Roles          *[]string `json:"roles,omitempty"`
	Hobbies        *[]string `json:"hobbies,omitempty"`
	AvatarURL      *string   `json:"avatarUrl,omitempty"`
	BannerURL      *string   `json:"bannerUrl,omitempty"`
	TelegramHandle *string   `json:"telegramHandle,omitempty"`
}

type ToggleReactionInput struct {
	Emoji string `json:"emoji"`
}

type AddCommentInput struct {
	Text     string  `json:"text"`
	ParentID *string `json:"parentId,omitempty"`
}

func NewID() string {
	return "id_" + time.Now().Format("150405.000000000")
}

func NormalizeArticle(a *Article) {
	if a.Audience == "" {
		a.Audience = "public"
	}
	if a.Status == "" {
		a.Status = "published"
	}
	if a.Reactions == nil {
		a.Reactions = []ArticleReaction{}
	}
}

func NormalizeCommunity(c *Community) {
	if c.AboutShort == "" {
		if len(c.Description) > 140 {
			c.AboutShort = c.Description[:140]
		} else {
			c.AboutShort = c.Description
		}
	}
}
