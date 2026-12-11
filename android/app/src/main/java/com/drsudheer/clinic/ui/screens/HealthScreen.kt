package com.drsudheer.clinic.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import coil3.compose.AsyncImage
import com.drsudheer.clinic.data.ClinicRepository
import com.drsudheer.clinic.data.HealthArticle
import com.drsudheer.clinic.ui.AppUiState
import com.drsudheer.clinic.ui.theme.ClinicTheme
import com.drsudheer.clinic.ui.theme.SurfaceWhite

private val ARTICLE_CATEGORIES = listOf(
    "All",
    "Diabetes",
    "Blood Pressure",
    "General Wellness",
    "Preventive Health",
    "Nutrition",
    "Healthy Lifestyle",
    "Common Infections",
)

@Composable
fun HealthScreen(
    uiState: AppUiState,
    repository: ClinicRepository,
    selectedArticle: HealthArticle?,
    onSelectArticle: (HealthArticle?) -> Unit,
) {
    val c = ClinicTheme.colors
    var category by remember { mutableStateOf("All") }
    var search by remember { mutableStateOf("") }

    val filtered = remember(uiState.articles, category, search) {
        uiState.articles.filter { art ->
            val catOk = category == "All" || art.category.equals(category, ignoreCase = true)
            val query = search.trim().lowercase()
            val searchOk = query.isEmpty() ||
                art.title.lowercase().contains(query) ||
                art.summary.lowercase().contains(query) ||
                art.category.lowercase().contains(query)
            catOk && searchOk
        }
    }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(c.canvas),
        contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 20.dp, bottom = 110.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text("PATIENT EDUCATION", color = c.secondary, style = MaterialTheme.typography.labelSmall)
                Text("Health Resources", style = MaterialTheme.typography.headlineMedium, color = c.textPrimary)
            }
        }

        item {
            OutlinedTextField(
                value = search,
                onValueChange = { search = it },
                placeholder = { Text("Search health guides...") },
                leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null, tint = c.textMuted) },
                singleLine = true,
                shape = RoundedCornerShape(50),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = c.secondary,
                    unfocusedBorderColor = c.hairline,
                    focusedContainerColor = c.surface,
                    unfocusedContainerColor = c.surface,
                    focusedTextColor = c.textPrimary,
                    unfocusedTextColor = c.textPrimary,
                ),
                modifier = Modifier.fillMaxWidth(),
            )
        }

        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(ARTICLE_CATEGORIES) { cat ->
                    val selected = category == cat
                    FilterChip(
                        selected = selected,
                        onClick = { category = cat },
                        label = {
                            Text(
                                text = cat,
                                color = if (selected) SurfaceWhite else c.textPrimary,
                                fontWeight = FontWeight.SemiBold,
                            )
                        },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = c.primary,
                            containerColor = c.surface,
                        ),
                    )
                }
            }
        }

        items(filtered, key = { it.slug }) { article ->
            Surface(
                shape = RoundedCornerShape(22.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.hairline),
                shadowElevation = 2.dp,
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { onSelectArticle(article) },
            ) {
                Column {
                    AsyncImage(
                        model = repository.resolveImageUrl(article.imageUrl),
                        contentDescription = article.title,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(145.dp)
                            .background(c.mintSoft),
                    )
                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                        ) {
                            Text(article.category, color = c.secondary, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                            Text(article.readTime, color = c.textMuted, fontSize = 11.sp)
                        }
                        Text(article.title, style = MaterialTheme.typography.titleMedium, color = c.textPrimary)
                        Text(
                            article.summary,
                            style = MaterialTheme.typography.bodyMedium,
                            color = c.textMuted,
                            maxLines = 2,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                }
            }
        }
    }

    selectedArticle?.let { article ->
        Dialog(
            onDismissRequest = { onSelectArticle(null) },
            properties = DialogProperties(usePlatformDefaultWidth = false),
        ) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .background(c.canvas),
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(c.surface)
                        .padding(horizontal = 12.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    IconButton(onClick = { onSelectArticle(null) }) {
                        Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Back", tint = c.textPrimary)
                    }
                    Text(article.category, color = c.secondary, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                }

                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .verticalScroll(rememberScrollState())
                        .padding(horizontal = 20.dp, vertical = 12.dp),
                    verticalArrangement = Arrangement.spacedBy(14.dp),
                ) {
                    Text(article.title, style = MaterialTheme.typography.headlineMedium, color = c.textPrimary)
                    Text("${article.readTime} • ${article.reviewStatus}", style = MaterialTheme.typography.bodyMedium, color = c.textMuted)
                    AsyncImage(
                        model = repository.resolveImageUrl(article.imageUrl),
                        contentDescription = article.title,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(190.dp)
                            .clip(RoundedCornerShape(20.dp))
                            .background(c.mintSoft),
                    )
                    article.content.split("\n\n").forEach { para ->
                        Text(para, style = MaterialTheme.typography.bodyLarge, color = c.textPrimary)
                    }
                    Surface(
                        shape = RoundedCornerShape(14.dp),
                        color = c.mintSoft,
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Text(
                            text = "Educational Notice: General health awareness only; consult Dr. Kanugula Sudheer for personal medical advice.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = c.textPrimary,
                            fontSize = 12.sp,
                            modifier = Modifier.padding(12.dp),
                        )
                    }
                    Spacer(Modifier.height(24.dp))
                }
            }
        }
    }
}
