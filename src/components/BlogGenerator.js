import React, { useRef, useState } from 'react';
import BlogEditor from './BlogEditor';
import { generateBlogWithCohere } from '../services/cohereService';
import { useEffect } from 'react';
import { Input, Button, Spin, message, Layout, Empty, Typography, Space, Tooltip } from 'antd';
import { Content, Header } from 'antd/es/layout/layout';
import { MenuOutlined, FileAddOutlined, FileSearchOutlined, CoffeeOutlined } from '@ant-design/icons'
import Sider from 'antd/es/layout/Sider';
import BlogHistory from './BlogHistory';
import Title from 'antd/es/typography/Title';
import { Grid } from 'antd';

const { useBreakpoint } = Grid;

const BlogGenerator = () => {
  const [loading, setLoading] = useState(false);
  const [isShow, setIsShow] = useState(false);
  const [keyword, setKeyword] = useState(false);
  const [history, setHistory] = useState([]);
  const [collapsed, setCollapsed] = useState(true);
  const [messageApi, contextHolder] = message.useMessage();
  const [searchKeyword, setSearchKeyword] = useState("");
  const inputRef = useRef(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [originalTitle, setOriginalTitle] = useState('');
  const [originalContent, setOriginalContent] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editingPostTimestamp, setEditingPostTimestamp] = useState(null);
  const screens = useBreakpoint();
  const isMobile = !screens.md;

  const handleGenerate = async () => {
    setLoading(true);
    const result = await generateBlogWithCohere(keyword);
    setContent(result);
    setOriginalContent(result);
    setLoading(false);
  };

  const removeMarkdown = (markdown) => {
    return markdown
      .replace(/(\*\*|__)(.*?)\1/g, '$2') // bold
      .replace(/(\*|_)(.*?)\1/g, '$2') // italic
      .replace(/`(.*?)`/g, '$1') // inline code
      .replace(/~~(.*?)~~/g, '$1') // strikethrough
      .replace(/^>+\s?/gm, '') // blockquote
      .replace(/^#+\s?/gm, '') // heading
      .replace(/!\[.*?\]\(.*?\)/g, '') // image
      .replace(/\[.*?\]\(.*?\)/g, '') // link
      .replace(/[*\-+]\s/g, '') // unordered list
      .replace(/\d+\.\s/g, '') // ordered list
      .replace(/\n{2,}/g, '\n') // multiple newlines
      .trim();
  };

  const extractFirstLine = (content) => {
    if (!content) return "";
    const firstLine = content.split("\n")[0];
    return removeMarkdown(firstLine).trim();
  };

  const extractTitle = (content) => {
    if (!content) return "";
    const firstLine = content.split("\n")[0]; // Lấy dòng đầu tiên
    const title = firstLine.split(":")[0];   // Lấy phần trước dấu ":"
    return removeMarkdown(title).trim();
  };

  const handleSave = () => {
    if (content) {
      if (isEditing) {
        setIsEditing(false);
      }

      const cleanContent = removeMarkdown(content || "");
      const title = extractTitle(cleanContent);
      const firstLine = extractFirstLine(cleanContent);
      const newHistory = [
        ...history,
        {
          title: title,
          firstLine: firstLine,
          content: content,
          timestamp: new Date().toISOString(),
        },
      ];
      setHistory(newHistory);
      localStorage.setItem('blogHistory', JSON.stringify(newHistory));
      messageApi.open({
        type: 'success',
        content: 'Lưu bài biết thành công!',
      });
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleSaveChanges = () => {
    setOriginalContent(content);
    setIsEditing(false);
    messageApi.open({
      type: 'success',
      content: "Đã lưu thay đổi",
    });
  };

  const handleCancelEdit = () => {
    setContent(originalContent);
    setIsEditing(false);
    messageApi.open({
      type: 'success',
      content: "Đã hủy thay đổi",
    });
  };

  const handleReset = () => {
    setKeyword("");
    setContent("");
    setIsEditing(false);
  };

  const handleSelectHistory = (item) => {
    setContent(item.content);
    setKeyword(item.title);
  };

  const handleDelete = (index) => {
    const newHistory = [...history].reverse().filter((_, i) => i !== index);
    setHistory(newHistory);
    localStorage.setItem("blogHistory", JSON.stringify(newHistory));
    messageApi.open({
      type: 'success',
      content: 'Đã xóa bài viết thành công!',
    });
  };

  const handleToggleMenu = () => {
    setCollapsed(!collapsed);
  };

  const handleSearch = () => {
    setCollapsed(false);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 200); // hoặc 300ms nếu cần delay lâu hơn
  };

  useEffect(() => {
    const savedHistory = JSON.parse(localStorage.getItem('blogHistory')) || [];
    setHistory(savedHistory);
  }, []);

  return (
    <>
      {contextHolder}
      <Layout
        Layout
        style={{ minHeight: "100vh", marginLeft: collapsed ? 50 : 260 }}
      >
        <Sider
          theme="light"
          width={260}
          collapsedWidth={50}
          collapsed={collapsed}
          onCollapse={setCollapsed}
          isShow={isShow}
          style={{
            display: "flex",
            borderRight: "1px solid #eee",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "10px",
            marginBottom: "30px",
            position: "fixed",
            height: "100vh",
            left: 0,
            top: 0,
            bottom: 0,
            zIndex: 100,
            padding: 5,
            transition: "width 0.2s",
            overflowY: "hidden",
            overflowX: "hidden",
          }}
        >
          {/* Toggle Menu Button */}
          <div
            style={{
              padding: "10px 0",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              height: "50",
              backgroundColor: "#fff",
            }}
          >
            <Tooltip
              placement="right"
              title={collapsed ? "Mở Sidebar" : "Đóng Sidebar"}
            >
              <Button icon={<MenuOutlined />} onClick={handleToggleMenu} />
            </Tooltip>
          </div>

          {/* Action Menu Button  */}
          <div
            style={{
              padding: "10px 0",
              borderBottom: "1px solid #f0f0f0",
              display: "flex",
              alignItems: "center",
              justifyContent: collapsed ? "center" : "start",
              height: "max-content",
              backgroundColor: "#fff",
            }}
          >
            <Space direction="vertical" style={{ width: "100%" }}>
              <Tooltip
                placement="right"
                title={collapsed ? "Tạo mới bài viết" : ""}
              >
                <Button
                  style={{
                    width: "100%",
                    padding: 0,
                    justifyContent: !collapsed ? "start" : "",
                  }}
                  type="text"
                  icon={<FileAddOutlined style={{ fontSize: 20 }} />}
                  onClick={handleReset}
                >
                  {!collapsed ? "Tạo mới bài viết" : ""}
                </Button>
              </Tooltip>

              <Tooltip
                placement="right"
                title={collapsed ? "Tìm kiếm bài viết" : ""}
              >
                <Button
                  style={{
                    width: "100%",
                    padding: 0,
                    justifyContent: !collapsed ? "start" : "",
                  }}
                  type="text"
                  icon={<FileSearchOutlined style={{ fontSize: 20 }} />}
                  onClick={handleSearch}
                >
                  {!collapsed ? "Tìm kiếm bài viết" : ""}
                </Button>
              </Tooltip>

              <Input.Search
                ref={inputRef}
                placeholder="Nhập từ khóa tìm kiếm"
                allowClear
                onChange={(e) => setSearchKeyword(e.target.value)}
                style={{
                  width: "100%",
                  display: collapsed ? "none" : "block",
                  marginTop: 8,
                }}
              />
            </Space>
          </div>

          {/* History Content  */}
          {!collapsed && (
            <div
              style={{
                overflowY: "auto",
                height: "calc(100vh - 180px)",
                padding: "10px",
              }}
            >
              <Title type="secondary" level={5}>
                Lịch sử bài viết đã lưu:
              </Title>
              <BlogHistory
                history={history}
                onSelectHistory={handleSelectHistory}
                onDeleteHistory={handleDelete}
                searchKeyword={searchKeyword}
                setIsEditing={setIsEditing}
              />
            </div>
          )}
        </Sider>

        <Layout
          style={{
            marginTop: "50px",
            display: "flex",
          }}
        >
          <Header
            style={{
              background: "#fff",
              padding: 0,
              display: "flex",
              justifyContent: "center",
              borderBottom: "1px solid #eee",
              height: "50px",
              position: "fixed",
              zIndex: 10,
              left: 0,
              top: 0,
              right: 0,
              zIndex: 10,
              width: collapsed ? "calc(100% - 50px)" : "calc(100% - 260px)",
              marginLeft: collapsed ? 50 : 260,
            }}
          >
            <Space
              size={10}
              style={{
                color: "black",
                fontSize: "22px",
                fontWeight: "600",
                margin: "auto 0",
                height: "50px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <CoffeeOutlined style={{ color: "brown" }} />
              <span style={{ color: "green" }}>Blog Generator</span>
            </Space>
          </Header>

          <Content style={{ width: "640px", margin: "0 auto" }}>
            {!isEditing && (
              <>
                <Input.Search
                  style={{
                    marginTop: 10
                  }}
                  placeholder="Nhập từ khóa"
                  enterButton={
                    loading ? (
                      <>
                        <Spin size="small" /> Đang tạo bài viết
                      </>
                    ) : (
                      "Tạo bài viết"
                    )
                  }
                  size="large"
                  onSearch={handleGenerate}
                  onChange={(e) => setKeyword(e.target.value)}
                  disabled={loading}
                />
              </>
            )}

            {!content && (
              <>
                <Typography.Paragraph
                  type="secondary"
                  style={{ marginBottom: 10 }}
                >
                  Ví dụ: "Chủ nghĩa tối giản" v.v.
                </Typography.Paragraph>
                <Empty description="Chưa có bài viết nào" />
              </>
            )}

            {(content || isEditing) && (
              <BlogEditor
                title={title}
                setTitle={setTitle}
                content={content}
                setContent={setContent}
                isEditing={isEditing}
                handleSave={handleSave}
                handleEdit={handleEdit}
                handleReset={handleReset}
                handleSaveChanges={handleSaveChanges}
                handleCancelEdit={handleCancelEdit}
              />
            )}
          </Content>
        </Layout>
      </Layout>
    </>
  );
};

export default BlogGenerator;